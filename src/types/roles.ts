import { LucideIcon } from "lucide-react";

export type UserRole = "student" | "hosteller" | "faculty" | "staff" | "warden" | "admin" | "developer";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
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
  student: "Student",
  hosteller: "Hosteller",
  faculty: "Academic Supervisor",
  staff: "Staff",
  warden: "Warden",
  admin: "Admin",
  developer: "Developer",
};

export const ROLE_COLORS: Record<UserRole, string> = {
  student: "bg-info text-info-foreground",
  hosteller: "bg-primary text-primary-foreground",
  faculty: "bg-warning text-warning-foreground",
  staff: "bg-success text-success-foreground",
  warden: "bg-accent text-accent-foreground",
  admin: "bg-destructive text-destructive-foreground",
  developer: "bg-foreground text-background",
};
