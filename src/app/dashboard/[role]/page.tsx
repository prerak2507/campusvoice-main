"use client";

import { useParams } from "next/navigation";
import { UserRole } from "@/types/roles";
import StudentDashboard from "@/components/pages/dashboards/StudentDashboard";
import HostellerDashboard from "@/components/pages/dashboards/HostellerDashboard";
import FacultyDashboard from "@/components/pages/dashboards/FacultyDashboard";
import StaffDashboard from "@/components/pages/dashboards/StaffDashboard";
import WardenDashboard from "@/components/pages/dashboards/WardenDashboard";
import AdminDashboard from "@/components/pages/dashboards/AdminDashboard";
import DeveloperDashboard from "@/components/pages/dashboards/DeveloperDashboard";

export default function RoleDashboardPage() {
  const params = useParams();
  const role = params?.role as UserRole;

  switch (role) {
    case "student": return <StudentDashboard />;
    case "hosteller": return <HostellerDashboard />;
    case "faculty": return <FacultyDashboard />;
    case "staff": return <StaffDashboard />;
    case "warden": return <WardenDashboard />;
    case "admin": return <AdminDashboard />;
    case "developer": return <DeveloperDashboard />;
    default: return <div>Invalid Role</div>;
  }
}
