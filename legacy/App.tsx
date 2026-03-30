"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardLayout } from "@/components/layouts/DashboardLayout";

import Index from "./pages/Index";
import LoginPage from "./pages/Login";
import Unauthorized from "./pages/Unauthorized";
import NotFound from "./pages/NotFound";
import PlaceholderPage from "./pages/PlaceholderPage";

import StudentDashboard from "./pages/dashboards/StudentDashboard";
import HostellerDashboard from "./pages/dashboards/HostellerDashboard";
import FacultyDashboard from "./pages/dashboards/FacultyDashboard";
import StaffDashboard from "./pages/dashboards/StaffDashboard";
import WardenDashboard from "./pages/dashboards/WardenDashboard";
import AdminDashboard from "./pages/dashboards/AdminDashboard";
import DeveloperDashboard from "./pages/dashboards/DeveloperDashboard";
import WardenAssignStaff from "./pages/dashboards/WardenAssignStaff";
import HostelAnalytics from "./pages/dashboards/HostelAnalytics";

import {
  ReportIssueForm, MyReportsList, CommunityReports, TrustRewards,
  Warnings, MonthlyUsage, Settings, Notifications, Leaderboard
} from "@/components/shared";

const queryClient = new QueryClient();

// Helper for pages not yet fully built as shared components (e.g. Admin/Developer specific)
const P = ({ title }: { title: string }) => <PlaceholderPage title={title} />;

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/unauthorized" element={<Unauthorized />} />

            {/* Student */}
            <Route path="/dashboard/student" element={<ProtectedRoute allowedRoles={["student"]}><DashboardLayout /></ProtectedRoute>}>
              <Route index element={<StudentDashboard />} />
              <Route path="report" element={<ReportIssueForm />} />
              <Route path="my-reports" element={<MyReportsList userId="1" />} />
              <Route path="community" element={<CommunityReports />} />
              <Route path="trust" element={<TrustRewards />} />
              <Route path="warnings" element={<Warnings />} />
              <Route path="usage" element={<MonthlyUsage />} />
              <Route path="leaderboard" element={<Leaderboard />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="settings" element={<Settings />} />
            </Route>

            {/* Hosteller */}
            <Route path="/dashboard/hosteller" element={<ProtectedRoute allowedRoles={["hosteller"]}><DashboardLayout /></ProtectedRoute>}>
              <Route index element={<HostellerDashboard />} />
              <Route path="report" element={<ReportIssueForm allowHostel={true} />} />
              <Route path="my-reports" element={<MyReportsList userId="2" showDomainFilter />} />
              <Route path="community" element={<CommunityReports showHostelTab />} />
              <Route path="trust" element={<TrustRewards />} />
              <Route path="warnings" element={<Warnings />} />
              <Route path="usage" element={<MonthlyUsage />} />
              <Route path="leaderboard" element={<Leaderboard />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="settings" element={<Settings />} />
            </Route>

            {/* Faculty */}
            <Route path="/dashboard/faculty" element={<ProtectedRoute allowedRoles={["faculty"]}><DashboardLayout /></ProtectedRoute>}>
              <Route index element={<FacultyDashboard />} />
              <Route path="issues" element={<CommunityReports />} />
              <Route path="escalations" element={<P title="Academic Escalations" />} />
              <Route path="analytics" element={<P title="Academic Analytics" />} />
              <Route path="leaderboard" element={<Leaderboard />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="settings" element={<Settings />} />
            </Route>

            {/* Staff */}
            <Route path="/dashboard/staff" element={<ProtectedRoute allowedRoles={["staff"]}><DashboardLayout /></ProtectedRoute>}>
              <Route index element={<StaffDashboard />} />
              <Route path="campus-tasks" element={<CommunityReports />} />
              <Route path="hostel-tasks" element={<CommunityReports showHostelTab />} />
              <Route path="verification" element={<P title="Verification & Proof" />} />
              <Route path="progress" element={<P title="Progress Updates" />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="settings" element={<Settings />} />
            </Route>

            {/* Warden */}
            <Route path="/dashboard/warden" element={<ProtectedRoute allowedRoles={["warden"]}><DashboardLayout /></ProtectedRoute>}>
              <Route index element={<WardenDashboard />} />
              <Route path="reports" element={<CommunityReports showHostelTab />} />
              <Route path="community" element={<CommunityReports showHostelTab />} />
              <Route path="assign" element={<WardenAssignStaff />} />
              <Route path="analytics" element={<HostelAnalytics />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="settings" element={<Settings />} />
            </Route>

            {/* Admin */}
            <Route path="/dashboard/admin" element={<ProtectedRoute allowedRoles={["admin"]}><DashboardLayout /></ProtectedRoute>}>
              <Route index element={<AdminDashboard />} />
              <Route path="reports" element={<CommunityReports showHostelTab />} />
              <Route path="users" element={<P title="User Management" />} />
              <Route path="roles" element={<P title="Roles & Permissions" />} />
              <Route path="trust" element={<P title="Trust & Warnings Config" />} />
              <Route path="policy" element={<P title="Reporting Policy" />} />
              <Route path="notifications" element={<P title="Notifications & Announcements" />} />
              <Route path="features" element={<P title="Feature Release Center" />} />
              <Route path="analytics" element={<P title="Analytics" />} />
              <Route path="heatmap" element={<P title="Heatmap / 3D Dashboard" />} />
              <Route path="data" element={<P title="Import / Export" />} />
              <Route path="audit" element={<P title="Audit Logs" />} />
              <Route path="settings" element={<Settings />} />
            </Route>

            {/* Developer */}
            <Route path="/dashboard/developer" element={<ProtectedRoute allowedRoles={["developer"]}><DashboardLayout /></ProtectedRoute>}>
              <Route index element={<DeveloperDashboard />} />
              <Route path="campuses" element={<P title="Campus Management" />} />
              <Route path="boundary" element={<P title="Boundary Setup" />} />
              <Route path="buildings" element={<P title="Building & Floor Mapping" />} />
              <Route path="models" element={<P title="3D Model Management" />} />
              <Route path="admin-access" element={<P title="Admin Access Control" />} />
              <Route path="features" element={<P title="System Features" />} />
              <Route path="notifications" element={<P title="System Notifications" />} />
              <Route path="structure" element={<P title="Structural Settings" />} />
              <Route path="audit" element={<P title="Global Audit Logs" />} />
              <Route path="settings" element={<Settings />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
