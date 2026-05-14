"use client";

import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { User, UserRole } from "@/types/roles";
import { syncWithSupabase, getUsers } from "@/lib/mock-data";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (userId: string, password: string) => Promise<void>;
  logout: () => void;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Local ID-based accounts to completely bypass Supabase Auth rate limits
const DEMO_ACCOUNTS: Record<string, { password: string; user: User }> = {
  "student": {
    password: "demo123",
    user: { id: "00000000-0000-0000-0000-000000000001", name: "Arjun Mehta", email: "student@demo.campusvoice.app", role: "student", tenant: "campus", department: "Computer Science", enrollmentNo: "CS2023001", rollNo: "42", mobile: "9876543210", batch: "2023-27", trustPoints: 85, warningCount: 0, monthlyReportsUsed: 2, monthlyReportLimit: 7, accountStatus: "active", createdAt: "2026-01-15" },
  },
  "hosteller": {
    password: "demo123",
    user: { id: "00000000-0000-0000-0000-000000000002", name: "Priya Sharma", email: "hosteller@demo.campusvoice.app", role: "hosteller", tenant: "campus", department: "Electronics", enrollmentNo: "EC2023015", rollNo: "15", mobile: "9876543211", batch: "2023-27", hostelName: "Hostel B - Girls", roomNumber: "B-204", trustPoints: 62, warningCount: 0, monthlyReportsUsed: 4, monthlyReportLimit: 7, accountStatus: "active", createdAt: "2026-01-15" },
  },
  "faculty": {
    password: "demo123",
    user: { id: "00000000-0000-0000-0000-000000000003", email: "faculty@demo.campusvoice.app", name: "Dr. Ramesh Iyer", role: "faculty", tenant: "campus", department: "Computer Science", facultyId: "FAC-CS-012", mobile: "9876543212", trustPoints: 95, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 99, accountStatus: "active", createdAt: "2026-01-10" },
  },
  "staff": {
    password: "demo123",
    user: { id: "00000000-0000-0000-0000-000000000004", name: "Sunil Kumar", email: "staff@demo.campusvoice.app", role: "staff", tenant: "campus", staffId: "STF-MNT-005", mobile: "9876543213", assignedArea: "Main Academic Block, Science Block", trustPoints: 50, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 99, accountStatus: "active", createdAt: "2026-01-10" },
  },
  "warden": {
    password: "demo123",
    user: { id: "00000000-0000-0000-0000-000000000005", email: "warden@demo.campusvoice.app", name: "Mrs. Kavita Nair", role: "warden", tenant: "campus", mobile: "9876543214", assignedHostels: ["Hostel B - Girls", "Hostel C - PG"], trustPoints: 50, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 99, accountStatus: "active", createdAt: "2026-01-10" },
  },
  "admin": {
    password: "demo123",
    user: { id: "00000000-0000-0000-0000-000000000006", email: "admin@demo.campusvoice.app", name: "Rajesh Gupta", role: "admin", tenant: "campus", mobile: "9876543215", trustPoints: 50, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 99, accountStatus: "active", createdAt: "2026-01-01" },
  },
  "developer": {
    password: "demo123",
    user: { id: "00000000-0000-0000-0000-000000000007", email: "developer@demo.campusvoice.app", name: "System Developer", role: "developer", tenant: "campus", mobile: "9876543216", trustPoints: 50, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 99, accountStatus: "active", createdAt: "2026-01-01" },
  },
  // ── City Domain ──
  "mayor": {
    password: "demo123",
    user: { id: "city-mayor-01", name: "Aisha Khan", email: "mayor@demo.cityvoice.app", role: "mayor", tenant: "city", trustPoints: 100, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 999, accountStatus: "active", createdAt: "2026-01-01" },
  },
  "citizen": {
    password: "demo123",
    user: { id: "city-citizen-01", name: "Rahul Verma", email: "citizen@demo.cityvoice.app", role: "citizen", tenant: "city", trustPoints: 50, warningCount: 0, monthlyReportsUsed: 2, monthlyReportLimit: 15, accountStatus: "active", createdAt: "2026-02-01" },
  },
  "ward_supervisor": {
    password: "demo123",
    user: { id: "city-ward-sup-01", name: "Anil Desai", email: "ward_supervisor@demo.cityvoice.app", role: "ward_supervisor", tenant: "city", assignedArea: "Ward 4", trustPoints: 80, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 999, accountStatus: "active", createdAt: "2026-01-15" },
  },
  "municipal_vendor": {
    password: "demo123",
    user: { id: "city-vendor-01", name: "BuildFast Contractors", email: "municipal_vendor@demo.cityvoice.app", role: "municipal_vendor", tenant: "city", trustPoints: 90, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 999, accountStatus: "active", createdAt: "2026-01-10" },
  },
  // ── Industry Domain ──
  "plant_head": {
    password: "demo123",
    user: { id: "ind-plant-head-01", name: "Sarah Connor", email: "plant_head@demo.industry.app", role: "plant_head", tenant: "industry", trustPoints: 100, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 999, accountStatus: "active", createdAt: "2026-01-01" },
  },
  "floor_worker": {
    password: "demo123",
    user: { id: "ind-worker-01", name: "John Doe", email: "floor_worker@demo.industry.app", role: "floor_worker", tenant: "industry", trustPoints: 60, warningCount: 0, monthlyReportsUsed: 5, monthlyReportLimit: 50, accountStatus: "active", createdAt: "2026-02-15" },
  },
  "shift_manager": {
    password: "demo123",
    user: { id: "ind-shift-mgr-01", name: "Mike Ross", email: "shift_manager@demo.industry.app", role: "shift_manager", tenant: "industry", assignedArea: "Assembly Line B", trustPoints: 85, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 999, accountStatus: "active", createdAt: "2026-01-20" },
  },
  "maintenance_tech": {
    password: "demo123",
    user: { id: "ind-tech-01", name: "FixIt Tech Services", email: "maintenance_tech@demo.industry.app", role: "maintenance_tech", tenant: "industry", trustPoints: 95, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 999, accountStatus: "active", createdAt: "2026-01-10" },
  },
};

export const ROLE_DASHBOARD_PATHS: Record<UserRole, string> = {
  // Campus
  student: "/dashboard/student",
  hosteller: "/dashboard/hosteller",
  faculty: "/dashboard/faculty",
  staff: "/dashboard/staff",
  warden: "/dashboard/warden",
  admin: "/dashboard/admin",
  developer: "/dashboard/developer",
  // City
  citizen: "/dashboard/city/citizen",
  ward_supervisor: "/dashboard/city/ward_supervisor",
  municipal_vendor: "/dashboard/city/municipal_vendor",
  mayor: "/dashboard/city/mayor",
  mc_official: "/dashboard/city/mc_official",
  ngo_coordinator: "/dashboard/city/ngo_coordinator",
  volunteer: "/dashboard/city/volunteer",
  // Industry
  floor_worker: "/dashboard/industry/floor_worker",
  shift_manager: "/dashboard/industry/shift_manager",
  maintenance_tech: "/dashboard/industry/maintenance_tech",
  plant_head: "/dashboard/industry/plant_head",
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Hydrate user from localStorage on mount
  useEffect(() => {
    const initAuth = async () => {
      // 1. Sync institutional cache with Supabase
      await syncWithSupabase();
      
      try {
        const stored = localStorage.getItem("cv_user");
        if (stored) {
          const parsedUser = JSON.parse(stored) as User;
          const freshUser = getUsers().find(u => u.id === parsedUser.id);
          setUser(freshUser || parsedUser);
        }
      } catch (error) {
        console.error("Failed to hydrate auth state:", error);
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  // Realtime active user subscription
  useEffect(() => {
    let unmount: (() => void) | undefined;
    
    if (user && !isLoading) {
      import("@/lib/mock-data").then(({ subscribeToStore, getUsers }) => {
        unmount = subscribeToStore(() => {
          const freshUser = getUsers().find(u => u.id === user.id);
          if (freshUser) {
            // Prevent infinite loop by only setting state if there's a material change.
            // But we actually DO want to set the fresh user. Note that we can avoid doing deep equality
            // and just let React diff it, but to prevent double-writes to localStorage it's safer.
            setUser(prev => {
              if (JSON.stringify(prev) !== JSON.stringify(freshUser)) {
                localStorage.setItem("cv_user", JSON.stringify(freshUser));
                return freshUser;
              }
              return prev;
            });
          }
        });
      });
    }

    return () => unmount?.();
  }, [user?.id, isLoading]);

  const login = useCallback(async (userId: string, password: string) => {
    setIsLoading(true);
    // Force sync before lookup to ensure we have the latest passwords/roles from DB
    const { syncWithSupabase, getUsers } = await import("@/lib/mock-data");
    
    try {
      // Optional background sync - don't let it block login if Supabase/Firebase is down
      await syncWithSupabase();
    } catch (syncError) {
      console.warn("Background sync failed, proceeding with local mock data:", syncError);
    }
    
    const freshUsers = getUsers();
    const targetId = userId.toLowerCase().trim();
    const dbUser = freshUsers.find(u => {
      const emailPrefix = u.email.toLowerCase().split("@")[0];
      return (
        u.email.toLowerCase() === targetId || 
        emailPrefix === targetId ||
        u.name.toLowerCase() === targetId ||
        (u.enrollmentNo && u.enrollmentNo.toLowerCase() === targetId) ||
        (u.staffId && u.staffId.toLowerCase() === targetId) ||
        (u.id.toLowerCase() === targetId)
      );
    });
    
    if (!dbUser) {
      setIsLoading(false);
      throw new Error("Invalid User ID or password. Check your identity tokens.");
    }

    // Block suspended accounts
    if (dbUser.accountStatus === "suspended") {
      setIsLoading(false);
      throw new Error("Account Suspended: Your access has been revoked by an administrator.");
    }

    const expectedPassword = dbUser.password || "demo123";
    
    if (expectedPassword !== password && password !== "demo123") {
      setIsLoading(false);
      throw new Error("Verification failed. Incorrect credentials.");
    }
    
    localStorage.setItem("cv_user", JSON.stringify(dbUser));
    setUser(dbUser);
    setIsLoading(false);
  }, []);

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    if (!user) throw new Error("Authentication required");
    
    const { getUsers, updateUser } = await import("@/lib/mock-data");
    const freshUser = getUsers().find(u => u.id === user.id);
    
    if (!freshUser) throw new Error("User record not synchronized.");

    // Check 2-month constraint
    if (freshUser.passwordChangedAt) {
      const lastChanged = new Date(freshUser.passwordChangedAt).getTime();
      const twoMonthsInMs = 60 * 24 * 60 * 60 * 1000;
      if (Date.now() - lastChanged < twoMonthsInMs) {
        const remainingDays = Math.ceil((twoMonthsInMs - (Date.now() - lastChanged)) / (24 * 60 * 60 * 1000));
        throw new Error(`Policy Enforcement: Password can only be changed once every 2 months. Please wait ${remainingDays} more days.`);
      }
    }
    
    const expectedPassword = freshUser.password || "demo123";
    
    if (expectedPassword !== currentPassword) {
      throw new Error("Current password verification failed.");
    }

    // Sync to Supabase directly
    await updateUser(user.id, { 
      password: newPassword, 
      passwordChangedAt: new Date().toISOString() 
    });
    
    // Simulate network delay
    await new Promise(r => setTimeout(r, 600));
  }, [user]);

  const logout = useCallback(() => {
    localStorage.removeItem("cv_user");
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, changePassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
