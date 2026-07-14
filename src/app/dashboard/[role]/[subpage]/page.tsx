"use client";

import { useParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { UserRole } from "@/types/roles";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ReportIssueForm, MyReportsList, CommunityReports, TrustRewards, 
  Warnings, MonthlyUsage, Settings, Notifications, Leaderboard,
  Analytics, Escalations, Verification, Progress, UserManager,
  AuditLogViewer, GovernancePolicy, FeatureConsole, SpatialHub, SystemTerminal, DataManagement,
  WardenAssignStaff, HostelAnalytics, AIIntelligenceDashboard, IoTCommandCenter
} from "@/components/shared";
import Unauthorized from "@/components/pages/Unauthorized";

const Placeholder = ({ title }: { title: string }) => (
  <div className="py-24 px-6 rounded-[40px] border border-dashed border-border/60 bg-muted/5 flex flex-col items-center text-center animate-fade-in max-w-4xl mx-auto">
     <div className="w-20 h-20 rounded-[32px] bg-primary/5 flex items-center justify-center mb-6">
        <div className="h-10 w-10 text-primary/20 bg-primary/5 rounded-full animate-pulse" />
     </div>
     <h1 className="text-3xl font-black tracking-tight text-foreground">{title}</h1>
     <p className="text-muted-foreground text-sm max-w-sm mt-3 font-medium">This governance node is currently undergoing institutional synchronization. Deployment scheduled for next protocol update.</p>
  </div>
);

export default function SubpageDispatcher() {
  const params = useParams();
  const { user } = useAuth();
  
  if (!params) return <Unauthorized />;
  
  const role = params?.role as UserRole;
  const subpage = params?.subpage as string;

  // Shared Subpages across all roles
  if (subpage === "settings") return <Settings />;
  if (subpage === "notifications") return <Notifications />;
  if (subpage === "leaderboard") return <Leaderboard />;

  // Role-Specific Dispatching
  if (role === "student" || role === "hosteller") {
    const isHosteller = role === "hosteller";
    switch (subpage) {
      case "report": return <ReportIssueForm allowHostel={isHosteller} />;
      case "my-reports": return <MyReportsList userId={user?.id || ""} showDomainFilter={isHosteller} />;
      case "community": return <CommunityReports showHostelTab={isHosteller} />;
      case "trust": return <TrustRewards />;
      case "warnings": return <Warnings />;
      case "usage": return <MonthlyUsage />;
    }
  }

  if (role === "faculty") {
    switch (subpage) {
      case "report": return <ReportIssueForm />;
      case "my-reports": return <MyReportsList userId={user?.id || ""} />;
      case "issues": return <CommunityReports restrictToDomain="campus" />;
      case "escalations": return <Escalations />;
      case "analytics": return <Analytics />;
      case "trust": return <TrustRewards />;
      case "warnings": return <Warnings />;
      case "usage": return <MonthlyUsage />;
    }
  }

  if (role === "staff") {
    switch (subpage) {
      case "campus-tasks": return <CommunityReports restrictToDomain="campus" />;
      case "hostel-tasks": return <CommunityReports restrictToDomain="hostel" />;
      case "verification": return <Verification />;
      case "progress": return <Progress />;
    }
  }

  if (role === "warden") {
    switch (subpage) {
      case "reports": return <CommunityReports restrictToDomain="hostel" />;
      case "community": return <CommunityReports restrictToDomain="hostel" />;
      case "assign": return <WardenAssignStaff />;
      case "analytics": return <HostelAnalytics />;
      case "ai-intel": return <AIIntelligenceDashboard mode="warden" />;
    }
  }

  if (role === "admin") {
    switch (subpage) {
      case "reports": return <CommunityReports showHostelTab={true} />;
      case "users": return <UserManager />;
      case "roles": return <GovernancePolicy initialTab="roles" />;
      case "trust": return <GovernancePolicy initialTab="trust" />;
      case "policy": return <GovernancePolicy initialTab="policy" />;
      case "features": return <FeatureConsole />;
      case "analytics": return <Analytics />;
      case "heatmap": return <SpatialHub restrictToLayer="boundary" />;
      case "data": return <DataManagement />;
      case "audit": return <AuditLogViewer />;
      case "admin-access": return <SystemTerminal mode="access" />;
      case "ai-intel": return <AIIntelligenceDashboard mode="full" />;
      case "iot-telemetry": return <IoTCommandCenter />;
    }
  }

  if (role === "developer") {
    switch (subpage) {
      case "spatial-twin": return <SpatialHub />; // Unified 3D Digital Twin
      case "pulse": return <SpatialHub initialLayer="heatmap" />;
      case "geofence": return <SpatialHub initialLayer="boundary" />;
      case "structural": return <SpatialHub initialLayer="buildings" />;
      case "asset": return <SpatialHub initialLayer="models" />;
      case "admin-access": return <SystemTerminal mode="access" />;
      case "features": return <FeatureConsole />;
      case "structure": return <SystemTerminal mode="structure" />;
      case "terminal": return <SystemTerminal mode="telemetry" />;
      case "audit": return <AuditLogViewer />;
      case "iot-telemetry": return <IoTCommandCenter />;
    }
  }

  // Known role but a sub-page that isn't wired up yet → show a "coming soon"
  // placeholder instead of a misleading "Unauthorized" screen.
  const knownRoles: UserRole[] = ["student", "hosteller", "faculty", "staff", "warden", "admin", "developer"];
  if (role && knownRoles.includes(role)) {
    const title = subpage
      ? subpage.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
      : "Section";
    return <Placeholder title={title} />;
  }

  return <Unauthorized />;
}
