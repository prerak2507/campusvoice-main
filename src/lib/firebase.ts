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

// A proxy that mimics the Database API but uses Firebase Firestore
type FirebaseResponse = { data: any, error: any };

// Recursively replaces undefined values with null to prevent Firebase setDoc errors
function sanitizeData(obj: any): any {
  if (obj === null || obj === undefined) return null;
  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeData(item));
  }
  if (typeof obj === 'object') {
    const sanitized: any = {};
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        const val = obj[key];
        if (val === undefined) {
          sanitized[key] = null;
        } else {
          sanitized[key] = sanitizeData(val);
        }
      }
    }
    return sanitized;
  }
  return obj;
}

export const firebase = {
  from: (table: string) => {
    return {
      select: (fields: string) => {
        let _limit: number | null = null;
        let _orderField: string | null = null;
        let _orderDirection: 'asc' | 'desc' = 'asc';

        let runQuery = async (): Promise<FirebaseResponse> => {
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
          maybeSingle: async (): Promise<FirebaseResponse> => {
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
      insert: (data: any[]): Promise<FirebaseResponse> => {
        const promise = Promise.all(data.map(async (item) => {
          const id = item.id || crypto.randomUUID();
          await setDoc(doc(db, table, id), sanitizeData(item));
          return item;
        })).then(results => ({ data: results, error: null })).catch(error => ({ data: null, error }));
        return promise;
      },
      upsert: (data: any[], options?: any): Promise<FirebaseResponse> => {
        const promise = Promise.all(data.map(async (item) => {
          const id = item.id || crypto.randomUUID();
          await setDoc(doc(db, table, id), sanitizeData(item), { merge: true });
          return item;
        })).then(results => ({ data: results, error: null })).catch(error => ({ data: null, error }));
        return promise;
      },
      update: (data: any) => {
        let _eqField: string | null = null;
        let _eqValue: string | null = null;

        const runUpdate = async (): Promise<FirebaseResponse> => {
          try {
            const sanitizedPayload = sanitizeData(data);
            if (_eqField) {
              if (_eqField === 'id') {
                await setDoc(doc(db, table, _eqValue!), sanitizedPayload, { merge: true });
              } else {
                const querySnapshot = await getDocs(collection(db, table));
                const updates = querySnapshot.docs
                  .filter(d => d.data()[_eqField!] === _eqValue)
                  .map(d => setDoc(doc(db, table, d.id), sanitizedPayload, { merge: true }));
                await Promise.all(updates);
              }
            } else {
              const querySnapshot = await getDocs(collection(db, table));
              const updates = querySnapshot.docs.map(d => setDoc(doc(db, table, d.id), sanitizedPayload, { merge: true }));
              await Promise.all(updates);
            }
            return { data: null, error: null };
          } catch (error) {
            return { data: null, error };
          }
        };

        const builder = {
          eq: (field: string, value: string) => {
            _eqField = field;
            _eqValue = value;
            return builder;
          },
          then: (onfulfilled: any) => {
            return runUpdate().then(onfulfilled);
          }
        } as any;

        return builder;
      },
      delete: () => {
        let _eqField: string | null = null;
        let _eqValue: string | null = null;

        const runDelete = async (): Promise<FirebaseResponse> => {
          try {
            if (_eqField) {
              if (_eqField === 'id') {
                await deleteDoc(doc(db, table, _eqValue!));
              } else {
                const querySnapshot = await getDocs(collection(db, table));
                const deletions = querySnapshot.docs
                  .filter(d => d.data()[_eqField!] === _eqValue)
                  .map(d => deleteDoc(doc(db, table, d.id)));
                await Promise.all(deletions);
              }
            } else {
              const querySnapshot = await getDocs(collection(db, table));
              const deletions = querySnapshot.docs.map(d => deleteDoc(doc(db, table, d.id)));
              await Promise.all(deletions);
            }
            return { data: null, error: null };
          } catch (error) {
            return { data: null, error };
          }
        };

        const builder = {
          eq: (field: string, value: string) => {
            _eqField = field;
            _eqValue = value;
            return builder;
          },
          then: (onfulfilled: any) => {
            return runDelete().then(onfulfilled);
          }
        } as any;

        return builder;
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

export const supabase = firebase;
