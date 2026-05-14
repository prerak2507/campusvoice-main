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
          label: "System Orchestrator",
          items: [
            { title: "Home", url: "/dashboard/developer", icon: Home },
            { title: "System Terminal", url: "/dashboard/developer/terminal", icon: Zap },
            { title: "Structural Settings", url: "/dashboard/developer/structure", icon: Wrench },
            { title: "Admin Assignment", url: "/dashboard/developer/admin-access", icon: UserCog },
          ],
        },
        {
          label: "Data & Telemetry",
          items: [
            { title: "Audit Trail", url: "/dashboard/developer/audit", icon: ScrollText },
            { title: "Data Maintenance", url: "/dashboard/developer/settings", icon: Settings },
            { title: "Pulse Heatmap", url: "/dashboard/developer/pulse", icon: MapPin },
          ],
        },
      ];

    // ── City Domain ──
    case "citizen":
      return [
        {
          label: "Main",
          items: [
            { title: "Home", url: "/dashboard/city/citizen", icon: Home },
            { title: "Report Civic Issue", url: "/dashboard/city/citizen/report", icon: FileText },
            { title: "My Reports", url: "/dashboard/city/citizen/my-reports", icon: ClipboardList },
            { title: "Community Reports", url: "/dashboard/city/citizen/community", icon: Users },
          ],
        },
        {
          label: "Profile",
          items: [
            { title: "Trust & Rewards", url: "/dashboard/city/citizen/trust", icon: Award },
            { title: "Leaderboard", url: "/dashboard/city/citizen/leaderboard", icon: TrendingUp },
          ],
        },
        {
          label: "System",
          items: [
            { title: "Notifications", url: "/dashboard/city/citizen/notifications", icon: Bell },
          ],
        },
      ];

    case "ward_supervisor":
      return [
        {
          label: "Ward Operations",
          items: [
            { title: "Home", url: "/dashboard/city/ward_supervisor", icon: Home },
            { title: "Ward Reports", url: "/dashboard/city/ward_supervisor/reports", icon: FileText },
            { title: "Community Supported", url: "/dashboard/city/ward_supervisor/community", icon: Users },
            { title: "Assign to Vendor", url: "/dashboard/city/ward_supervisor/assign", icon: Send },
            { title: "Ward Analytics", url: "/dashboard/city/ward_supervisor/analytics", icon: BarChart3 },
          ],
        },
        {
          label: "System",
          items: [
            { title: "Notifications", url: "/dashboard/city/ward_supervisor/notifications", icon: Bell },
          ],
        },
      ];

    case "municipal_vendor":
      return [
        {
          label: "Assigned Work",
          items: [
            { title: "Home", url: "/dashboard/city/municipal_vendor", icon: Home },
            { title: "Active Tasks", url: "/dashboard/city/municipal_vendor/tasks", icon: ClipboardList },
            { title: "Verification & Proof", url: "/dashboard/city/municipal_vendor/verification", icon: CheckSquare },
            { title: "SLA Status", url: "/dashboard/city/municipal_vendor/sla", icon: AlertTriangle },
          ],
        },
        {
          label: "System",
          items: [
            { title: "Notifications", url: "/dashboard/city/municipal_vendor/notifications", icon: Bell },
          ],
        },
      ];

    case "mayor":
      return [
        {
          label: "Civic Command Center",
          items: [
            { title: "Home", url: "/dashboard/city/mayor", icon: Home },
            { title: "All Civic Reports", url: "/dashboard/city/mayor/reports", icon: FileText },
            { title: "Vendor SLA Performance", url: "/dashboard/city/mayor/vendor-sla", icon: AlertTriangle },
            { title: "City Heatmap", url: "/dashboard/city/mayor/heatmap", icon: Map },
            { title: "Civic Analytics", url: "/dashboard/city/mayor/analytics", icon: LineChart },
            { title: "Verification Queue", url: "/dashboard/city/mayor/verification", icon: Eye },
            { title: "Audit Trace", url: "/dashboard/city/mayor/audit", icon: Fingerprint },
          ],
        },
      ];

    // ── Industry Domain ──
    case "floor_worker":
      return [
        {
          label: "Main",
          items: [
            { title: "Home", url: "/dashboard/industry/floor_worker", icon: Home },
            { title: "Report Hazard", url: "/dashboard/industry/floor_worker/report", icon: FileText },
            { title: "My Reports", url: "/dashboard/industry/floor_worker/my-reports", icon: ClipboardList },
            { title: "Plant Reports", url: "/dashboard/industry/floor_worker/community", icon: Users },
          ],
        },
        {
          label: "Profile",
          items: [
            { title: "Safety Score", url: "/dashboard/industry/floor_worker/trust", icon: Award },
            { title: "Leaderboard", url: "/dashboard/industry/floor_worker/leaderboard", icon: TrendingUp },
          ],
        },
        {
          label: "System",
          items: [
            { title: "Notifications", url: "/dashboard/industry/floor_worker/notifications", icon: Bell },
          ],
        },
      ];

    case "shift_manager":
      return [
        {
          label: "Shift Operations",
          items: [
            { title: "Home", url: "/dashboard/industry/shift_manager", icon: Home },
            { title: "Zone Reports", url: "/dashboard/industry/shift_manager/reports", icon: FileText },
            { title: "Critical Approvals", url: "/dashboard/industry/shift_manager/community", icon: Users },
            { title: "Assign to Tech", url: "/dashboard/industry/shift_manager/assign", icon: Send },
            { title: "Zone Analytics", url: "/dashboard/industry/shift_manager/analytics", icon: BarChart3 },
          ],
        },
        {
          label: "System",
          items: [
            { title: "Notifications", url: "/dashboard/industry/shift_manager/notifications", icon: Bell },
          ],
        },
      ];

    case "maintenance_tech":
      return [
        {
          label: "Assigned Work",
          items: [
            { title: "Home", url: "/dashboard/industry/maintenance_tech", icon: Home },
            { title: "Active Tasks", url: "/dashboard/industry/maintenance_tech/tasks", icon: ClipboardList },
            { title: "Verification & Proof", url: "/dashboard/industry/maintenance_tech/verification", icon: CheckSquare },
            { title: "SLA Status", url: "/dashboard/industry/maintenance_tech/sla", icon: AlertTriangle },
          ],
        },
        {
          label: "System",
          items: [
            { title: "Notifications", url: "/dashboard/industry/maintenance_tech/notifications", icon: Bell },
          ],
        },
      ];

    case "plant_head":
      return [
        {
          label: "Plant Command Center",
          items: [
            { title: "Home", url: "/dashboard/industry/plant_head", icon: Home },
            { title: "All Plant Reports", url: "/dashboard/industry/plant_head/reports", icon: FileText },
            { title: "Contractor SLA", url: "/dashboard/industry/plant_head/vendor-sla", icon: AlertTriangle },
            { title: "Factory Heatmap", url: "/dashboard/industry/plant_head/heatmap", icon: Map },
            { title: "Operational Analytics", url: "/dashboard/industry/plant_head/analytics", icon: LineChart },
            { title: "Verification Queue", url: "/dashboard/industry/plant_head/verification", icon: Eye },
            { title: "Audit Trace", url: "/dashboard/industry/plant_head/audit", icon: Fingerprint },
          ],
        },
      ];

    default:
      return [];
  }
}
