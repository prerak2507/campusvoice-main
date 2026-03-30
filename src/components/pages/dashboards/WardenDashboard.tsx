"use client";

import { useAuth } from "@/contexts/AuthContext";
import { WardenAssignStaff, HostelAnalytics, CommunityReports } from "@/components/shared";
import { Users, FileText, AlertTriangle, UserCheck, Shield, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function WardenDashboard() {
  const { user } = useAuth();

  return (
    <div className="space-y-6 animate-fade-in w-full max-w-7xl mx-auto px-1 md:px-0 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            Welcome back, {user?.name.split(" ")[0]} <span className="text-xl">👋</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Here's your hostel operations overview</p>
        </div>
        <Button className="bg-orange-600 hover:bg-orange-700 text-white font-medium rounded-md shadow-sm">
          <UserCheck className="h-4 w-4 mr-2" /> Assign Duties
        </Button>
      </div>

      {/* Stats Cluster */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-sm border-border bg-card">
          <CardContent className="p-5 flex flex-col justify-between h-full">
             <div className="flex justify-between items-start mb-2">
               <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Hostellers</span>
               <div className="p-2 rounded-md bg-blue-500/10 text-blue-500">
                 <Users className="h-4 w-4" />
               </div>
             </div>
             <div>
               <div className="text-3xl font-bold text-foreground">450</div>
               <div className="text-xs text-muted-foreground mt-1">Currently registered</div>
             </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border bg-card">
          <CardContent className="p-5 flex flex-col justify-between h-full">
             <div className="flex justify-between items-start mb-2">
               <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Open Issues</span>
               <div className="p-2 rounded-md bg-orange-500/10 text-orange-500">
                 <FileText className="h-4 w-4" />
               </div>
             </div>
             <div>
               <div className="text-3xl font-bold text-foreground">12</div>
               <div className="text-xs text-muted-foreground mt-1">Awaiting review</div>
             </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border bg-card">
          <CardContent className="p-5 flex flex-col justify-between h-full">
             <div className="flex justify-between items-start mb-2">
               <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Escalations</span>
               <div className="p-2 rounded-md bg-red-500/10 text-red-500">
                 <AlertTriangle className="h-4 w-4" />
               </div>
             </div>
             <div>
               <div className="text-3xl font-bold text-foreground">2</div>
               <div className="text-xs text-muted-foreground mt-1">Requires immediate action</div>
             </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border bg-card">
          <CardContent className="p-5 flex flex-col justify-between h-full">
             <div className="flex justify-between items-start mb-2">
               <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Staff On Duty</span>
               <div className="p-2 rounded-md bg-emerald-500/10 text-emerald-500">
                 <Shield className="h-4 w-4" />
               </div>
             </div>
             <div>
               <div className="text-3xl font-bold text-foreground">8</div>
               <div className="text-xs text-muted-foreground mt-1">Active in hostel blocks</div>
             </div>
          </CardContent>
        </Card>
      </div>

      {/* Analytics & Staff grids */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
         <div className="bg-card border border-border rounded-xl p-6 shadow-sm overflow-hidden flex flex-col">
            <div className="flex items-center justify-between mb-4">
               <h2 className="font-bold text-lg">Hostel Analytics</h2>
            </div>
            <HostelAnalytics />
         </div>
         <div className="bg-card border border-border rounded-xl p-6 shadow-sm overflow-hidden flex flex-col">
            <div className="flex items-center justify-between mb-4">
               <h2 className="font-bold text-lg">Staff Workload</h2>
            </div>
            <WardenAssignStaff />
         </div>
      </div>

      {/* Reports Section */}
      <div className="mt-8">
         <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
               <div className="h-8 w-8 rounded-full bg-blue-500/10 flex items-center justify-center">
                  <FileText className="h-4 w-4 text-blue-500" />
               </div>
               <h2 className="font-bold text-lg">Active Hostel Reports</h2>
            </div>
            <CommunityReports showHostelTab={true} />
         </div>
      </div>
    </div>
  );
}
