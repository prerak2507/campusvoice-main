"use client";

import { useAuth } from "@/contexts/AuthContext";
import { CommunityReports, UserManager, DataManagement, AuditLogViewer, SystemTerminal } from "@/components/shared";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, Users, FileText, Database, Activity, CheckCircle2, AlertTriangle, Settings, Building2, Wrench } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import { useState, useEffect } from "react";
import { getIssueStats, getUsers, subscribeToStore } from "@/lib/mock-data";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    users: 0,
    reports: 0,
    campuses: 3,
    health: "99.9%"
  });
  const [activeTab, setActiveTab] = useState("users");

  const loadStats = () => {
    const allUsers = getUsers();
    const issueStats = getIssueStats();
    setStats(prev => ({
      ...prev,
      users: allUsers.length,
      reports: issueStats.total
    }));
  };

  useEffect(() => {
    loadStats();
    const unsubscribe = subscribeToStore(loadStats);
    return () => unsubscribe();
  }, []);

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
        <Button 
          onClick={() => setActiveTab("settings")}
          className="bg-red-600 hover:bg-red-700 text-white font-black text-[10px] uppercase tracking-widest rounded-xl shadow-lg shadow-red-600/20 px-6 h-12 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <Settings className="h-3.5 w-3.5 mr-2" /> Global Settings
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
               <div className="text-3xl font-bold text-foreground">{stats.campuses}</div>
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
               <div className="text-3xl font-bold text-foreground">{stats.users.toLocaleString()}</div>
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
               <div className="text-3xl font-bold text-foreground">{stats.reports}</div>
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
               <div className="text-3xl font-bold text-foreground">{stats.health}</div>
               <div className="text-xs text-muted-foreground mt-1">All services operational</div>
             </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Workspace Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6 mt-4">
        <TabsList className="h-14 bg-card/60 backdrop-blur-xl border border-border/40 p-1.5 w-full md:w-auto inline-flex overflow-x-auto rounded-2xl shadow-xl shadow-black/5">
          <TabsTrigger value="users" className="rounded-md px-6 font-medium text-sm flex items-center gap-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none">
            <Users className="h-4 w-4" /> Identity & Access
          </TabsTrigger>
          <TabsTrigger value="reports" className="rounded-md px-6 font-medium text-sm flex items-center gap-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none">
            <FileText className="h-4 w-4" /> Reports Pipeline
          </TabsTrigger>
          <TabsTrigger value="data" className="rounded-md px-6 font-medium text-sm flex items-center gap-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none">
            <Database className="h-4 w-4" /> Platform State
          </TabsTrigger>
          <TabsTrigger value="audit" className="rounded-xl px-8 font-black text-[10px] uppercase tracking-widest flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-lg shadow-primary/20 transition-all">
            <Activity className="h-3.5 w-3.5" /> Security Ledger
          </TabsTrigger>
          <TabsTrigger value="settings" className="rounded-xl px-8 font-black text-[10px] uppercase tracking-widest flex items-center gap-2 data-[state=active]:bg-red-600 data-[state=active]:text-white data-[state=active]:shadow-lg shadow-red-600/20 transition-all">
            <Wrench className="h-3.5 w-3.5" /> Global Settings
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
           <TabsContent value="settings" className="mt-0 focus-visible:outline-none focus-visible:ring-0">
             <SystemTerminal mode="structure" />
           </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
