import {
  Home, FileText, Users, AlertTriangle, BarChart3, Bell, Settings, Award,
  ShieldAlert, Gauge, ClipboardList, Building2, Map, Layers3, Upload,
  Send, BookOpen, TrendingUp, CheckSquare, Eye, UserCog, Lock,
  Megaphone, ToggleRight, Download, ScrollText, Globe, MapPin, Box, Wrench,
  Zap, LineChart, Database, Fingerprint
} from "lucide-react";
import { NavGroup, UserRole } from "@/types/roles";

export function getNavGroups(role: UserRole): NavGroup[] {
  switch (role) {
    case "student":
      return [
        {
          label: "Main",
          items: [
            { title: "Home", url: "/dashboard/student", icon: Home },
            { title: "Report Issue", url: "/dashboard/student/report", icon: FileText },
            { title: "My Reports", url: "/dashboard/student/my-reports", icon: ClipboardList },
            { title: "Community Reports", url: "/dashboard/student/community", icon: Users },
          ],
        },
        {
          label: "Profile",
          items: [
            { title: "Trust & Rewards", url: "/dashboard/student/trust", icon: Award },
            { title: "Warnings", url: "/dashboard/student/warnings", icon: ShieldAlert },
            { title: "Monthly Usage", url: "/dashboard/student/usage", icon: Gauge },
            { title: "Leaderboard", url: "/dashboard/student/leaderboard", icon: TrendingUp },
          ],
        },
        {
          label: "System",
          items: [
            { title: "Notifications", url: "/dashboard/student/notifications", icon: Bell },
            { title: "Settings", url: "/dashboard/student/settings", icon: Settings },
          ],
        },
      ];

    case "hosteller":
      return [
        {
          label: "Main",
          items: [
            { title: "Home", url: "/dashboard/hosteller", icon: Home },
            { title: "Report Issue", url: "/dashboard/hosteller/report", icon: FileText },
            { title: "My Reports", url: "/dashboard/hosteller/my-reports", icon: ClipboardList },
            { title: "Community Reports", url: "/dashboard/hosteller/community", icon: Users },
          ],
        },
        {
          label: "Profile",
          items: [
            { title: "Trust & Rewards", url: "/dashboard/hosteller/trust", icon: Award },
            { title: "Warnings", url: "/dashboard/hosteller/warnings", icon: ShieldAlert },
            { title: "Monthly Usage", url: "/dashboard/hosteller/usage", icon: Gauge },
            { title: "Leaderboard", url: "/dashboard/hosteller/leaderboard", icon: TrendingUp },
          ],
        },
        {
          label: "System",
          items: [
            { title: "Notifications", url: "/dashboard/hosteller/notifications", icon: Bell },
            { title: "Settings", url: "/dashboard/hosteller/settings", icon: Settings },
          ],
        },
      ];

    case "faculty":
      return [
        {
          label: "Main",
          items: [
            { title: "Home", url: "/dashboard/faculty", icon: Home },
            { title: "Academic Issues", url: "/dashboard/faculty/issues", icon: BookOpen },
            { title: "Escalations", url: "/dashboard/faculty/escalations", icon: AlertTriangle },
            { title: "Analytics", url: "/dashboard/faculty/analytics", icon: BarChart3 },
            { title: "Leaderboard", url: "/dashboard/faculty/leaderboard", icon: TrendingUp },
          ],
        },
        {
          label: "System",
          items: [
            { title: "Notifications", url: "/dashboard/faculty/notifications", icon: Bell },
            { title: "Settings", url: "/dashboard/faculty/settings", icon: Settings },
          ],
        },
      ];

    case "staff":
      return [
        {
          label: "Tasks",
          items: [
            { title: "Home", url: "/dashboard/staff", icon: Home },
            { title: "Campus Tasks", url: "/dashboard/staff/campus-tasks", icon: ClipboardList },
            { title: "Hostel Tasks", url: "/dashboard/staff/hostel-tasks", icon: Building2 },
          ],
        },
        {
          label: "Work",
          items: [
            { title: "Verification & Proof", url: "/dashboard/staff/verification", icon: CheckSquare },
            { title: "Progress Updates", url: "/dashboard/staff/progress", icon: TrendingUp },
          ],
        },
        {
          label: "System",
          items: [
            { title: "Notifications", url: "/dashboard/staff/notifications", icon: Bell },
            { title: "Settings", url: "/dashboard/staff/settings", icon: Settings },
          ],
        },
      ];

    case "warden":
      return [
        {
          label: "Hostel",
          items: [
            { title: "Home", url: "/dashboard/warden", icon: Home },
            { title: "Hostel Reports", url: "/dashboard/warden/reports", icon: FileText },
            { title: "Community Supported", url: "/dashboard/warden/community", icon: Users },
            { title: "Assign to Staff", url: "/dashboard/warden/assign", icon: Send },
            { title: "Hostel Analytics", url: "/dashboard/warden/analytics", icon: BarChart3 },
          ],
        },
        {
          label: "System",
          items: [
            { title: "Notifications", url: "/dashboard/warden/notifications", icon: Bell },
            { title: "Settings", url: "/dashboard/warden/settings", icon: Settings },
          ],
        },
      ];

    case "admin":
      return [
        {
          label: "Command Center",
          items: [
            { title: "Home", url: "/dashboard/admin", icon: Home },
            { title: "Reports", url: "/dashboard/admin/reports", icon: FileText },
            { title: "Users", url: "/dashboard/admin/users", icon: Users },
            { title: "Governance Policy", url: "/dashboard/admin/policy", icon: ShieldAlert },
            { title: "Notifications", url: "/dashboard/admin/notifications", icon: Megaphone },
            { title: "Feature Release", url: "/dashboard/admin/features", icon: Zap },
            { title: "Institutional Analytics", url: "/dashboard/admin/analytics", icon: LineChart },
            { title: "Campus Heatmap / 3D", url: "/dashboard/admin/heatmap", icon: Map },
            { title: "Institutional Data Sync", url: "/dashboard/admin/data", icon: Database },
            { title: "Audit Trace", url: "/dashboard/admin/audit", icon: Fingerprint },
            { title: "Settings", url: "/dashboard/admin/settings", icon: Settings },
          ],
        },
      ];

    case "developer":
      return [
        {
          label: "Spatial Architecture",
          items: [
            { title: "Home", url: "/dashboard/developer", icon: Home },
            { title: "Digital Twin Console", url: "/dashboard/developer/spatial-twin", icon: Layers3 },
            { title: "Pulse (Heatmap)", url: "/dashboard/developer/pulse", icon: MapPin },
            { title: "Geofence (Boundary)", url: "/dashboard/developer/geofence", icon: Globe },
            { title: "Structural (Buildings)", url: "/dashboard/developer/structural", icon: Box },
            { title: "Asset (Models)", url: "/dashboard/developer/asset", icon: Database },
          ],
        },
        {
          label: "Institutional Access",
          items: [
            { title: "Admin Assignment", url: "/dashboard/developer/admin-access", icon: UserCog },
            { title: "Feature Protocol", url: "/dashboard/developer/features", icon: ToggleRight },
            { title: "Audit Trail", url: "/dashboard/developer/audit", icon: ScrollText },
          ],
        },
        {
          label: "Core Infrastructure",
          items: [
            { title: "Structural Settings", url: "/dashboard/developer/structure", icon: Wrench },
            { title: "System Terminal", url: "/dashboard/developer/terminal", icon: Zap },
            { title: "Data Maintenance", url: "/dashboard/developer/settings", icon: Settings },
          ],
        },
      ];
  }
}
