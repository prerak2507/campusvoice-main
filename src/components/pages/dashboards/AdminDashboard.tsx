"use client";

import { useAuth } from "@/contexts/AuthContext";
import { CommunityReports, UserManager, DataManagement, AuditLogViewer } from "@/components/shared";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, Users, FileText, Database, Activity, CheckCircle2, AlertTriangle, Settings, Building2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function AdminDashboard() {
  const { user } = useAuth();

  return (
    <div className="space-y-6 animate-fade-in w-full max-w-7xl mx-auto px-1 md:px-0 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            Welcome back, {user?.name.split(" ")[0]} <span className="text-xl">👋</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Here's your institutional oversight</p>
        </div>
        <Button className="bg-red-600 hover:bg-red-700 text-white font-medium rounded-md shadow-sm">
          <Settings className="h-4 w-4 mr-2" /> Global Settings
        </Button>
      </div>

      {/* Stats Cluster */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-sm border-border bg-card">
          <CardContent className="p-5 flex flex-col justify-between h-full">
             <div className="flex justify-between items-start mb-2">
               <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Campuses</span>
               <div className="p-2 rounded-md bg-blue-500/10 text-blue-500">
                 <Building2 className="h-4 w-4" />
               </div>
             </div>
             <div>
               <div className="text-3xl font-bold text-foreground">3</div>
               <div className="text-xs text-muted-foreground mt-1">Active instances</div>
             </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border bg-card">
          <CardContent className="p-5 flex flex-col justify-between h-full">
             <div className="flex justify-between items-start mb-2">
               <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Users</span>
               <div className="p-2 rounded-md bg-emerald-500/10 text-emerald-500">
                 <Users className="h-4 w-4" />
               </div>
             </div>
             <div>
               <div className="text-3xl font-bold text-foreground">1,048</div>
               <div className="text-xs text-muted-foreground mt-1">Across all roles</div>
             </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border bg-card">
          <CardContent className="p-5 flex flex-col justify-between h-full">
             <div className="flex justify-between items-start mb-2">
               <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Active Reports</span>
               <div className="p-2 rounded-md bg-orange-500/10 text-orange-500">
                 <FileText className="h-4 w-4" />
               </div>
             </div>
             <div>
               <div className="text-3xl font-bold text-foreground">24</div>
               <div className="text-xs text-muted-foreground mt-1">Needing resolution</div>
             </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border bg-card">
          <CardContent className="p-5 flex flex-col justify-between h-full">
             <div className="flex justify-between items-start mb-2">
               <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">System Health</span>
               <div className="p-2 rounded-md bg-green-500/10 text-green-500">
                 <Activity className="h-4 w-4" />
               </div>
             </div>
             <div>
               <div className="text-3xl font-bold text-foreground">99.9%</div>
               <div className="text-xs text-muted-foreground mt-1">All services operational</div>
             </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Workspace Tabs */}
      <Tabs defaultValue="users" className="space-y-6 mt-4">
        <TabsList className="h-12 bg-card border border-border p-1 w-full md:w-auto inline-flex overflow-x-auto rounded-lg">
          <TabsTrigger value="users" className="rounded-md px-6 font-medium text-sm flex items-center gap-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none">
            <Users className="h-4 w-4" /> Identity & Access
          </TabsTrigger>
          <TabsTrigger value="reports" className="rounded-md px-6 font-medium text-sm flex items-center gap-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none">
            <FileText className="h-4 w-4" /> Reports Pipeline
          </TabsTrigger>
          <TabsTrigger value="data" className="rounded-md px-6 font-medium text-sm flex items-center gap-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none">
            <Database className="h-4 w-4" /> Platform State
          </TabsTrigger>
          <TabsTrigger value="audit" className="rounded-md px-6 font-medium text-sm flex items-center gap-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none">
            <Activity className="h-4 w-4" /> Security Ledger
          </TabsTrigger>
        </TabsList>

        <div className="bg-card border border-border rounded-xl min-h-[500px] p-6 shadow-sm overflow-hidden">
           <TabsContent value="users" className="mt-0 focus-visible:outline-none focus-visible:ring-0">
             <UserManager />
           </TabsContent>
           <TabsContent value="reports" className="mt-0 focus-visible:outline-none focus-visible:ring-0">
             <CommunityReports showHostelTab={true} />
           </TabsContent>
           <TabsContent value="data" className="mt-0 focus-visible:outline-none focus-visible:ring-0">
             <DataManagement />
           </TabsContent>
           <TabsContent value="audit" className="mt-0 focus-visible:outline-none focus-visible:ring-0">
             <AuditLogViewer />
           </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
