import { initializeApp } from "firebase/app";
import { getFirestore, collection, doc, getDocs, setDoc, updateDoc, deleteDoc, onSnapshot, query, getDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "mock-key",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "mock-domain",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "mock-project",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "mock-bucket",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "mock-sender",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "mock-app"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// A proxy that mimics the Supabase API but uses Firebase Firestore
type SupabaseResponse = { data: any, error: any };

export const supabase = {
  from: (table: string) => {
    return {
      select: (fields: string) => {
        let _limit: number | null = null;
        let _orderField: string | null = null;
        let _orderDirection: 'asc' | 'desc' = 'asc';

        let runQuery = async (): Promise<SupabaseResponse> => {
          try {
            const querySnapshot = await getDocs(collection(db, table));
            let data = querySnapshot.docs.map(d => d.data());
            
            if (_orderField) {
              data.sort((a, b) => {
                if (_orderDirection === 'asc') return a[_orderField!] > b[_orderField!] ? 1 : -1;
                return a[_orderField!] < b[_orderField!] ? 1 : -1;
              });
            }
            
            if (_limit) data = data.slice(0, _limit);
            
            return { data, error: null };
          } catch (error) {
            return { data: null, error };
          }
        };
 
        const queryObj = {
          eq: (field: string, value: any) => {
            const originalRun = runQuery;
            runQuery = async () => {
              const { data, error } = await originalRun();
              if (error) return { data, error };
              return { data: (data as any[]).filter(item => item[field] === value), error: null };
            };
            return queryObj;
          },
          limit: (n: number) => { _limit = n; return queryObj; },
          order: (field: string, { ascending = true } = {}) => { 
            _orderField = field; 
            _orderDirection = ascending ? 'asc' : 'desc'; 
            return queryObj; 
          },
          maybeSingle: async (): Promise<SupabaseResponse> => {
            const { data, error } = await runQuery();
            return { data: data && data.length > 0 ? data[0] : null, error };
          },
          then: (callback: any) => {
            runQuery().then(callback);
          },
          // Added as an awaitable to handle 'await supabase.from().select()'
          async: () => runQuery()
        } as any;
        
        // Ensure the object itself is thenable so 'await queryObj' works
        (queryObj as any).then = (onfulfilled: any) => runQuery().then(onfulfilled);
        
        return queryObj;
      },
      insert: (data: any[]): Promise<SupabaseResponse> => {
        const promise = Promise.all(data.map(async (item) => {
          const id = item.id || crypto.randomUUID();
          await setDoc(doc(db, table, id), item);
          return item;
        })).then(results => ({ data: results, error: null })).catch(error => ({ data: null, error }));
        return promise;
      },
      upsert: (data: any[], options?: any): Promise<SupabaseResponse> => {
        const promise = Promise.all(data.map(async (item) => {
          const id = item.id || crypto.randomUUID();
          await setDoc(doc(db, table, id), item, { merge: true });
          return item;
        })).then(results => ({ data: results, error: null })).catch(error => ({ data: null, error }));
        return promise;
      },
      update: (data: any): Promise<SupabaseResponse> & { eq: (field: string, value: string) => Promise<SupabaseResponse> } => {
        const promise = (async (): Promise<SupabaseResponse> => {
          try {
            const querySnapshot = await getDocs(collection(db, table));
            const updates = querySnapshot.docs.map(d => updateDoc(doc(db, table, d.id), data));
            await Promise.all(updates);
            return { data: null, error: null };
          } catch (error) {
            return { data: null, error };
          }
        })() as any;

        promise.eq = (field: string, value: string): Promise<SupabaseResponse> => {
          return (async (): Promise<SupabaseResponse> => {
            try {
              if (field === 'id') {
                await updateDoc(doc(db, table, value), data);
              } else {
                const querySnapshot = await getDocs(collection(db, table));
                const updates = querySnapshot.docs
                  .filter(d => d.data()[field] === value)
                  .map(d => updateDoc(doc(db, table, d.id), data));
                await Promise.all(updates);
              }
              return { data: null, error: null };
            } catch (error) {
              return { data: null, error };
            }
          })();
        };
        return promise;
      },
      delete: (): Promise<SupabaseResponse> & { eq: (field: string, value: string) => Promise<SupabaseResponse> } => {
        const promise = (async (): Promise<SupabaseResponse> => {
          try {
            const querySnapshot = await getDocs(collection(db, table));
            const deletions = querySnapshot.docs.map(d => deleteDoc(doc(db, table, d.id)));
            await Promise.all(deletions);
            return { data: null, error: null };
          } catch (error) {
            return { data: null, error };
          }
        })() as any;

        promise.eq = (field: string, value: string): Promise<SupabaseResponse> => {
          return (async (): Promise<SupabaseResponse> => {
            try {
              if (field === 'id') {
                await deleteDoc(doc(db, table, value));
              } else {
                const querySnapshot = await getDocs(collection(db, table));
                const deletions = querySnapshot.docs
                  .filter(d => d.data()[field] === value)
                  .map(d => deleteDoc(doc(db, table, d.id)));
                await Promise.all(deletions);
              }
              return { data: null, error: null };
            } catch (error) {
              return { data: null, error };
            }
          })();
        };
        return promise;
      }
    };
  },
  channel: (channelName: string) => {
    let callbacks: { event: string, schema: string, table: string, cb: Function }[] = [];
    const channelObj = {
      on: (event: string, filter: any, cb: (payload: any) => void) => {
        if (event === 'postgres_changes') {
          callbacks.push({ event, schema: filter.schema, table: filter.table, cb });
        }
        return channelObj;
      },
      subscribe: () => {
        // For each table we are listening to, set up an onSnapshot
        const tables = [...new Set(callbacks.map(c => c.table))];
        tables.forEach(table => {
          onSnapshot(collection(db, table), (snapshot) => {
            snapshot.docChanges().forEach((change) => {
              const payload = {
                eventType: change.type === 'added' ? 'INSERT' : change.type === 'modified' ? 'UPDATE' : 'DELETE',
                new: change.type !== 'removed' ? change.doc.data() : null,
                old: change.type === 'removed' ? change.doc.data() : null
              };
              callbacks.filter(c => c.table === table).forEach(c => c.cb(payload));
            });
          });
        });
        return channelObj;
      }
    };
    return channelObj;
  }
};
