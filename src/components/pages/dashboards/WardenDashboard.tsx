"use client";

import { useAuth } from "@/contexts/AuthContext";
import { WardenAssignStaff, HostelAnalytics, CommunityReports } from "@/components/shared";
import { Users, FileText, AlertTriangle, UserCheck, Shield, ChevronRight, LayoutDashboard, UserCog, BarChart, ClipboardList } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export default function WardenDashboard() {
  const { user } = useAuth();

  return (
    <div className="space-y-8 animate-fade-in w-full max-w-7xl mx-auto px-4 md:px-0 pb-16">
      {/* Header - More Premium and Spaced */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2 border-b border-border/40">
        <div>
           <div className="flex items-center gap-2 text-primary font-black text-[10px] uppercase tracking-widest bg-primary/5 px-3 py-1 rounded-full border border-primary/10 w-fit mb-3">
              <Shield className="h-3 w-3" /> Hostel Administrative Service
           </div>
           <h1 className="text-4xl font-black tracking-tighter text-foreground">
             Warden Command <span className="text-primary/40 text-2xl ml-2">Center</span>
           </h1>
           <p className="text-muted-foreground font-medium mt-1">Institutional oversight for residential nodes and staffing protocols.</p>
        </div>
        <div className="flex items-center gap-3">
           <Button className="h-12 px-6 bg-slate-900 border-none hover:bg-slate-800 text-white font-bold rounded-xl shadow-xl transition-all hover:scale-[1.02]">
             <ClipboardList className="h-4 w-4 mr-2" /> Shift Schedule
           </Button>
           <Button className="h-12 px-6 bg-primary border-none hover:bg-primary/90 text-white font-bold rounded-xl shadow-xl transition-all hover:scale-[1.02]">
             <UserCheck className="h-4 w-4 mr-2" /> Assign Duties
           </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-8">
        <TabsList className="bg-muted/30 p-1 rounded-2xl border border-border/50 h-auto grid grid-cols-3 md:w-[600px]">
          <TabsTrigger value="overview" className="rounded-xl py-3 data-[state=active]:bg-card data-[state=active]:shadow-lg font-bold text-xs uppercase tracking-widest gap-2">
            <LayoutDashboard className="h-4 w-4" /> Overview
          </TabsTrigger>
          <TabsTrigger value="staffing" className="rounded-xl py-3 data-[state=active]:bg-card data-[state=active]:shadow-lg font-bold text-xs uppercase tracking-widest gap-2">
            <UserCog className="h-4 w-4" /> Staffing
          </TabsTrigger>
          <TabsTrigger value="analytics" className="rounded-xl py-3 data-[state=active]:bg-card data-[state=active]:shadow-lg font-bold text-xs uppercase tracking-widest gap-2">
            <BarChart className="h-4 w-4" /> Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Main Overview Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: "Hostellers", value: "450", sub: "Registered", icon: Users, color: "blue" },
              { label: "Open Issues", value: "12", sub: "Needs Review", icon: FileText, color: "orange" },
              { label: "Escalations", value: "2", sub: "Immediate", icon: AlertTriangle, color: "red" },
              { label: "Staff On Duty", value: "8", sub: "Active Now", icon: Shield, color: "emerald" },
            ].map((stat, i) => (
              <Card key={i} className="group hover:-translate-y-1 transition-all duration-500 rounded-3xl border-border/40 bg-card/60 backdrop-blur-xl shadow-xl shadow-primary/5 overflow-hidden">
                <CardContent className="p-8">
                  <div className="flex justify-between items-start mb-6">
                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{stat.label}</span>
                    <div className={cn("p-3 rounded-2xl opacity-80", 
                      stat.color === 'blue' ? 'bg-blue-500/10 text-blue-500' :
                      stat.color === 'orange' ? 'bg-orange-500/10 text-orange-500' :
                      stat.color === 'red' ? 'bg-red-500/10 text-red-500' :
                      'bg-emerald-500/10 text-emerald-500'
                    )}>
                      <stat.icon className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-4xl font-black tracking-tighter tabular-nums">{stat.value}</div>
                    <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest">{stat.sub}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="bg-card/40 backdrop-blur-md border border-border/40 rounded-[32px] p-8 shadow-2xl shadow-primary/5">
             <div className="flex items-center gap-4 mb-8">
                <div className="h-10 w-10 rounded-2xl bg-primary/10 flex items-center justify-center">
                   <FileText className="h-5 w-5 text-primary" />
                </div>
                <div>
                   <h2 className="text-xl font-black tracking-tight">Active Operation Stream</h2>
                   <p className="text-xs text-muted-foreground font-medium">Real-time reports originating from residential clusters.</p>
                </div>
             </div>
             <CommunityReports showHostelTab={true} />
          </div>
        </TabsContent>

        <TabsContent value="staffing" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
           <Card className="rounded-[40px] border-border/40 bg-card/60 backdrop-blur-xl p-10 shadow-2xl">
              <div className="flex items-center justify-between mb-10">
                 <div className="space-y-1">
                    <h2 className="text-2xl font-black tracking-tight">Deployment & Logistics</h2>
                    <p className="text-muted-foreground text-sm font-medium">Assign staff members to specific residential maintenance workflows.</p>
                 </div>
                 <div className="h-12 w-12 rounded-3xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                    <UserCog className="h-6 w-6" />
                 </div>
              </div>
              <WardenAssignStaff />
           </Card>
        </TabsContent>

        <TabsContent value="analytics" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
           <Card className="rounded-[40px] border-border/40 bg-card/60 backdrop-blur-xl p-10 shadow-2xl">
              <div className="flex items-center justify-between mb-10">
                 <div className="space-y-1">
                    <h2 className="text-2xl font-black tracking-tight">Residential Intelligence</h2>
                    <p className="text-muted-foreground text-sm font-medium">Deep-cycle analytics on hostel infrastructure and grievance patterns.</p>
                 </div>
                 <div className="h-12 w-12 rounded-3xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                    <BarChart className="h-6 w-6" />
                 </div>
              </div>
              <HostelAnalytics />
           </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
