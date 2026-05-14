import { LucideIcon } from "lucide-react";

export type UserRole = 
  // Campus Roles
  "student" | "hosteller" | "faculty" | "staff" | "warden" | "admin" | "developer" |
  // City Roles
  "citizen" | "ward_supervisor" | "municipal_vendor" | "mayor" | "mc_official" | "ngo_coordinator" | "volunteer" |
  // Industry Roles
  "floor_worker" | "shift_manager" | "maintenance_tech" | "plant_head";

export type TenantDomain = "campus" | "city" | "industry";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  tenant?: TenantDomain;
  avatarUrl?: string;
  department?: string;
  hostelName?: string;
  roomNumber?: string;
  assignedArea?: string;
  assignedHostels?: string[];
  trustPoints?: number;
  warningCount?: number;
  monthlyReportsUsed?: number;
  monthlyReportLimit?: number;
  enrollmentNo?: string;
  rollNo?: string;
  mobile?: string;
  batch?: string;
  facultyId?: string;
  staffId?: string;
  accountStatus?: string;
  createdAt?: string;
  password?: string;
  passwordChangedAt?: string;
}

export type UserProfile = User;

export interface AuditLog {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  targetEntity: string;
  targetId: string;
  details: string;
}

export interface NavItem {
  title: string;
  url: string;
  icon: LucideIcon;
  badge?: number;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const ROLE_LABELS: Record<UserRole, string> = {
  // Campus
  student: "Student",
  hosteller: "Hosteller",
  faculty: "Academic Supervisor",
  staff: "Staff",
  warden: "Warden",
  admin: "Admin",
  developer: "Developer",
  // City
  citizen: "Citizen",
  ward_supervisor: "Ward Supervisor",
  municipal_vendor: "Municipal Vendor",
  mayor: "Mayor",
  mc_official: "MC Official",
  ngo_coordinator: "NGO Coordinator",
  volunteer: "Volunteer",
  // Industry
  floor_worker: "Floor Worker",
  shift_manager: "Shift Manager",
  maintenance_tech: "Maintenance Tech",
  plant_head: "Plant Head",
};

export const ROLE_COLORS: Record<UserRole, string> = {
  // Campus
  student: "bg-blue-500 text-white",
  hosteller: "bg-green-500 text-white",
  faculty: "bg-orange-500 text-white",
  staff: "bg-slate-400 text-white",
  warden: "bg-orange-600 text-white",
  admin: "bg-red-500 text-white",
  developer: "bg-purple-500 text-white",
  // City
  citizen: "bg-blue-500 text-white",
  ward_supervisor: "bg-orange-500 text-white",
  municipal_vendor: "bg-slate-400 text-white",
  mayor: "bg-red-500 text-white",
  mc_official: "bg-indigo-600 text-white",
  ngo_coordinator: "bg-emerald-600 text-white",
  volunteer: "bg-sky-500 text-white",
  // Industry
  floor_worker: "bg-blue-500 text-white",
  shift_manager: "bg-orange-500 text-white",
  maintenance_tech: "bg-slate-400 text-white",
  plant_head: "bg-red-500 text-white",
};
