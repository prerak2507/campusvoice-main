"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { WardenAssignStaff, HostelAnalytics, CommunityReports, AIIntelligenceDashboard } from "@/components/shared";
import { Users, FileText, AlertTriangle, UserCheck, Shield, ChevronRight, LayoutDashboard, UserCog, BarChart, ClipboardList, X, Clock, User, BrainCircuit } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function WardenDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [showShiftModal, setShowShiftModal] = useState(false);
  const [shifts, setShifts] = useState([
    { id: "morning", name: "Morning Shift (08:00 - 16:00)", assigned: ["Sunil Kumar", "Ramesh Patel"] },
    { id: "evening", name: "Evening Shift (16:00 - 24:00)", assigned: ["Vijay Sharma"] },
    { id: "night", name: "Night Shift (24:00 - 08:00)", assigned: ["Amit Singh"] },
  ]);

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
           <Button 
             className="h-12 px-6 bg-slate-900 border-none hover:bg-slate-800 text-white font-bold rounded-xl shadow-xl transition-all hover:scale-[1.02]"
             onClick={() => setShowShiftModal(true)}
           >
             <ClipboardList className="h-4 w-4 mr-2" /> Shift Schedule
           </Button>
           <Button 
             className="h-12 px-6 bg-primary border-none hover:bg-primary/90 text-white font-bold rounded-xl shadow-xl transition-all hover:scale-[1.02]"
             onClick={() => setActiveTab("staffing")}
           >
             <UserCheck className="h-4 w-4 mr-2" /> Assign Duties
           </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
        <TabsList className="bg-muted/30 p-1 rounded-2xl border border-border/50 h-auto grid grid-cols-4 md:w-[780px]">
          <TabsTrigger value="overview" className="rounded-xl py-3 data-[state=active]:bg-card data-[state=active]:shadow-lg font-bold text-xs uppercase tracking-widest gap-2">
            <LayoutDashboard className="h-4 w-4" /> Overview
          </TabsTrigger>
          <TabsTrigger value="staffing" className="rounded-xl py-3 data-[state=active]:bg-card data-[state=active]:shadow-lg font-bold text-xs uppercase tracking-widest gap-2">
            <UserCog className="h-4 w-4" /> Staffing
          </TabsTrigger>
          <TabsTrigger value="analytics" className="rounded-xl py-3 data-[state=active]:bg-card data-[state=active]:shadow-lg font-bold text-xs uppercase tracking-widest gap-2">
            <BarChart className="h-4 w-4" /> Analytics
          </TabsTrigger>
          <TabsTrigger value="ai-intel" className="rounded-xl py-3 data-[state=active]:bg-card data-[state=active]:shadow-lg font-bold text-xs uppercase tracking-widest gap-2">
            <BrainCircuit className="h-4 w-4" /> AI Intel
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

        <TabsContent value="ai-intel" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <AIIntelligenceDashboard mode="warden" />
        </TabsContent>
      </Tabs>

      {/* Shift Scheduler Modal */}
      {showShiftModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
           <Card className="w-full max-w-lg bg-card border-border/40 shadow-2xl rounded-[32px] overflow-hidden">
              <div className="p-8 space-y-6">
                 {/* Header */}
                 <div className="flex justify-between items-center pb-4 border-b border-border/20">
                    <div className="space-y-1">
                       <span className="text-[10px] font-black text-primary uppercase tracking-widest bg-primary/5 px-2.5 py-0.5 rounded-full border border-primary/10">
                          Duty Logistics
                       </span>
                       <h3 className="text-xl font-black tracking-tight text-foreground">Shift Schedule Roster</h3>
                    </div>
                    <Button 
                      variant="ghost" size="icon" className="rounded-full hover:bg-muted" 
                      onClick={() => setShowShiftModal(false)}
                    >
                       <X className="h-5 w-5" />
                    </Button>
                 </div>

                 {/* Shifts List */}
                 <div className="space-y-4">
                    {shifts.map((shift) => (
                       <div key={shift.id} className="p-5 rounded-2xl bg-muted/30 border border-border/20 space-y-3">
                          <div className="flex justify-between items-center">
                             <h4 className="font-black text-sm text-foreground uppercase tracking-wide flex items-center gap-2">
                                <Clock className="h-4 w-4 text-primary" /> {shift.name}
                             </h4>
                             <span className="text-[9px] font-bold text-muted-foreground bg-background px-2.5 py-1 rounded-full border border-border/40 uppercase">
                                {shift.assigned.length} Allocated
                             </span>
                          </div>

                          <div className="flex flex-wrap gap-2">
                             {shift.assigned.map((staffName, i) => (
                                <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-background border border-border/40 text-[10px] font-black text-foreground uppercase">
                                   <User className="h-3 w-3 text-muted-foreground" /> {staffName}
                                   <button 
                                     className="text-muted-foreground/40 hover:text-rose-500 ml-1 transition-colors"
                                     onClick={() => {
                                       setShifts(prev => prev.map(s => s.id === shift.id ? { ...s, assigned: s.assigned.filter(name => name !== staffName) } : s));
                                       toast.success(`Removed ${staffName} from ${shift.id} shift.`);
                                     }}
                                   >
                                      ×
                                   </button>
                                </span>
                             ))}
                          </div>

                          {/* Add Personnel Input */}
                          <div className="flex gap-2">
                             <input 
                               type="text" 
                               placeholder="Personnel Name" 
                               className="flex-1 h-9 rounded-xl bg-background px-3 border border-border/40 text-xs font-bold focus:outline-none focus:ring-1 focus:ring-primary/20 uppercase"
                               onKeyDown={(e) => {
                                 if (e.key === 'Enter') {
                                   const val = (e.target as HTMLInputElement).value.trim();
                                   if (val) {
                                     setShifts(prev => prev.map(s => s.id === shift.id ? { ...s, assigned: [...s.assigned, val] } : s));
                                     (e.target as HTMLInputElement).value = "";
                                     toast.success(`Allocated ${val} to ${shift.id} shift.`);
                                   }
                                 }
                               }}
                             />
                             <Button 
                               className="h-9 px-3 bg-primary text-white hover:bg-primary/95 text-[10px] font-black uppercase tracking-wider rounded-xl"
                               onClick={(e) => {
                                 const input = (e.currentTarget.previousSibling as HTMLInputElement);
                                 const val = input.value.trim();
                                 if (val) {
                                   setShifts(prev => prev.map(s => s.id === shift.id ? { ...s, assigned: [...s.assigned, val] } : s));
                                   input.value = "";
                                   toast.success(`Allocated ${val} to ${shift.id} shift.`);
                                 }
                               }}
                             >
                                Allocate
                             </Button>
                          </div>
                       </div>
                    ))}
                 </div>

                 {/* Modal Footer */}
                 <div className="flex pt-4 border-t border-border/20 gap-4">
                    <Button 
                      variant="outline" className="flex-1 h-12 rounded-2xl font-black text-xs uppercase tracking-widest border border-border/40" 
                      onClick={() => setShowShiftModal(false)}
                    >
                       Cancel
                    </Button>
                    <Button 
                      className="flex-1 h-12 rounded-2xl font-black text-xs uppercase tracking-widest bg-primary text-white hover:bg-primary/95" 
                      onClick={() => {
                        setShowShiftModal(false);
                        toast.success("Roster Broadcasted", {
                          description: "Shift allocation successfully deployed and broadcasted to staff terminals."
                        });
                      }}
                    >
                       Commit Shift Setup
                    </Button>
                 </div>
              </div>
           </Card>
        </div>
      )}
    </div>
  );
}
