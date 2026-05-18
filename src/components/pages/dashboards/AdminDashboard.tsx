"use client";

import { useAuth } from "@/contexts/AuthContext";
import { CommunityReports, UserManager, DataManagement, AuditLogViewer, SystemTerminal, AIIntelligenceDashboard } from "@/components/shared";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, Users, FileText, Database, Activity, CheckCircle2, AlertTriangle, Settings, Building2, Wrench, ActivitySquare, BrainCircuit } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import { useState, useEffect } from "react";
import { getIssueStats, getUsers, subscribeToStore, BUILDINGS, getSettings } from "@/lib/mock-data";
import { HeatmapOverlay } from "@/components/shared/HeatmapOverlay";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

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
    
    // Dynamic calculation of protocol stability (health)
    const unhandled = (issueStats.byStatus["submitted"] || 0) + (issueStats.byStatus["ai_validation_pending"] || 0);
    const healthValue = Math.max(0, 100 - (unhandled * 0.5)).toFixed(1);

    setStats({
      users: allUsers.length,
      reports: issueStats.total,
      campuses: BUILDINGS.length,
      health: `${healthValue}%`
    });
  };

  useEffect(() => {
    loadStats();
    const unsubscribe = subscribeToStore(loadStats);
    return () => unsubscribe();
  }, []);

  const settings = getSettings();

  return (
    <div className="space-y-6 animate-fade-in w-full max-w-7xl mx-auto px-1 md:px-0 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            Welcome back, {user?.name.split(" ")[0]} <span className="text-xl">👋</span>
          </h1>
          <div className="text-sm text-muted-foreground mt-1 font-sans">
            Institutional oversight for <Badge variant="outline" className="text-primary font-black uppercase tracking-widest text-[9px] border-primary/20">{settings.campusName}</Badge>
          </div>
        </div>
        <div className="flex gap-3">
          <Button 
            variant="outline"
            onClick={() => setActiveTab("analytics")}
            className="border-dashed border-border font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-primary/5 px-6 h-12 transition-all"
          >
            <Activity className="h-3.5 w-3.5 mr-2" /> Live Analytics
          </Button>
          <Button 
            onClick={() => setActiveTab("settings")}
            className="bg-red-600 hover:bg-red-700 text-white font-black text-[10px] uppercase tracking-widest rounded-xl shadow-lg shadow-red-600/20 px-6 h-12 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Settings className="h-3.5 w-3.5 mr-2" /> Global Settings
          </Button>
        </div>
      </div>

      {/* Stats Cluster */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-sm border-border bg-card">
          <CardContent className="p-5 flex flex-col justify-between h-full">
             <div className="flex justify-between items-start mb-2">
               <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Buildings</span>
               <div className="p-2 rounded-md bg-blue-500/10 text-blue-500">
                 <Building2 className="h-4 w-4" />
               </div>
             </div>
             <div>
               <div className="text-3xl font-bold text-foreground">{BUILDINGS.length}</div>
               <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1 opacity-60">Verified nodes</div>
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
               <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1 opacity-60">Registered identities</div>
             </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border bg-card">
          <CardContent className="p-5 flex flex-col justify-between h-full">
             <div className="flex justify-between items-start mb-2">
               <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Active reports</span>
               <div className="p-2 rounded-md bg-orange-500/10 text-orange-500">
                 <FileText className="h-4 w-4" />
               </div>
             </div>
             <div>
               <div className="text-3xl font-bold text-foreground">{stats.reports}</div>
               <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1 opacity-60">Critical queue</div>
             </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border bg-card hover:border-emerald-500/40 transition-colors cursor-help group">
          <CardContent className="p-5 flex flex-col justify-between h-full">
             <div className="flex justify-between items-start mb-2">
               <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Protocol stability</span>
               <div className="p-2 rounded-md bg-green-500/10 text-green-500 group-hover:bg-green-500 group-hover:text-white transition-all">
                 <Shield className="h-4 w-4" />
               </div>
             </div>
             <div>
               <div className="text-3xl font-bold text-foreground">{stats.health}</div>
               <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1 opacity-60">Systems operational</div>
             </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Workspace Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6 mt-4">
        <TabsList className="h-14 bg-card/60 backdrop-blur-xl border border-border/40 p-1.5 w-full md:w-auto inline-flex overflow-x-auto rounded-2xl shadow-xl shadow-black/5">
          <TabsTrigger value="users" className="rounded-xl px-8 font-black text-[10px] uppercase tracking-widest flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-lg shadow-primary/20 transition-all">
            <Users className="h-4 w-4" /> Identity
          </TabsTrigger>
          <TabsTrigger value="reports" className="rounded-xl px-8 font-black text-[10px] uppercase tracking-widest flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-lg shadow-primary/20 transition-all">
            <FileText className="h-4 w-4" /> Pipeline
          </TabsTrigger>
          <TabsTrigger value="analytics" className="rounded-xl px-8 font-black text-[10px] uppercase tracking-widest flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-lg shadow-primary/20 transition-all">
            <Activity className="h-3.5 w-3.5" /> Heat Analytics
          </TabsTrigger>
          <TabsTrigger value="data" className="rounded-xl px-8 font-black text-[10px] uppercase tracking-widest flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-lg shadow-primary/20 transition-all">
            <Database className="h-4 w-4" /> Platform State
          </TabsTrigger>
          <TabsTrigger value="audit" className="rounded-xl px-8 font-black text-[10px] uppercase tracking-widest flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-lg shadow-primary/20 transition-all">
            <ActivitySquare className="h-3.5 w-3.5" /> Ledger
          </TabsTrigger>
          <TabsTrigger value="settings" className="rounded-xl px-8 font-black text-[10px] uppercase tracking-widest flex items-center gap-2 data-[state=active]:bg-red-600 data-[state=active]:text-white data-[state=active]:shadow-lg shadow-red-600/20 transition-all">
            <Wrench className="h-3.5 w-3.5" /> Structural
          </TabsTrigger>
          <TabsTrigger value="ai-intel" className="rounded-xl px-8 font-black text-[10px] uppercase tracking-widest flex items-center gap-2 data-[state=active]:bg-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg shadow-indigo-600/20 transition-all">
            <BrainCircuit className="h-3.5 w-3.5" /> AI Intel
          </TabsTrigger>
        </TabsList>

        <div className="bg-card/40 backdrop-blur-xl border border-border/50 rounded-3xl min-h-[500px] p-6 shadow-2xl shadow-primary/5 overflow-hidden">
           <TabsContent value="users" className="mt-0 focus-visible:outline-none focus-visible:ring-0">
             <UserManager />
           </TabsContent>
           <TabsContent value="reports" className="mt-0 focus-visible:outline-none focus-visible:ring-0">
             <CommunityReports showHostelTab={true} />
           </TabsContent>
           <TabsContent value="analytics" className="mt-0 focus-visible:outline-none focus-visible:ring-0 font-sans">
             <div className="space-y-8">
                <div className="flex flex-col gap-2">
                   <h2 className="text-xl font-black uppercase tracking-tighter">Campus Real-time Hub</h2>
                   <p className="text-sm text-muted-foreground font-medium uppercase tracking-widest text-[10px]">Hover over buildings to inspect live fault concentration and telemetry.</p>
                </div>
                
                <TooltipProvider delayDuration={0}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {BUILDINGS.map((building) => (
                        <Tooltip key={building.id}>
                          <TooltipTrigger asChild>
                              <div className="group relative h-40 bg-muted/20 border border-border/40 rounded-[32px] p-6 cursor-pointer overflow-hidden transition-all hover:bg-primary/5 hover:border-primary/20">
                                <div className="absolute -bottom-6 -right-6 opacity-5 group-hover:opacity-10 transition-opacity">
                                    <Building2 className="h-32 w-32" />
                                </div>
                                <div className="relative z-10 space-y-2">
                                    <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest bg-background/50 border-none px-2 py-1">{building.type}</Badge>
                                    <h3 className="font-black text-lg tracking-tight group-hover:text-primary transition-colors">{building.name}</h3>
                                    <div className="flex items-center gap-4 pt-2">
                                      <div className="flex flex-col">
                                          <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Floors</span>
                                          <span className="font-black text-xs">{building.floors.length} Nodes</span>
                                      </div>
                                      <div className="flex flex-col">
                                          <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Zones</span>
                                          <span className="font-black text-xs">{building.areas.length} Areas</span>
                                      </div>
                                    </div>
                                </div>
                              </div>
                          </TooltipTrigger>
                          <TooltipContent side="right" className="p-0 bg-transparent border-none shadow-none">
                              <HeatmapOverlay buildingName={building.name} />
                          </TooltipContent>
                        </Tooltip>
                    ))}
                  </div>
                </TooltipProvider>
             </div>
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
            <TabsContent value="ai-intel" className="mt-0 focus-visible:outline-none focus-visible:ring-0">
              <AIIntelligenceDashboard mode="full" />
            </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
