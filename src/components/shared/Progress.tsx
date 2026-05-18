"use client";

import { useMemo, useState, useEffect } from "react";
import { getIssues, subscribeToStore, STATUS_LABELS, STATUS_COLORS, SEVERITY_COLORS } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from "recharts";
import { Activity, LayoutList, Layers, Timer, Zap, ShieldCheck, Hammer, ArrowRight, X, MapPin, Calendar, User, Image as ImageIcon, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

export function Progress() {
  const [tick, setTick] = useState(0);
  const [selectedIssue, setSelectedIssue] = useState<any | null>(null);
  const refresh = () => setTick(t => t + 1);

  useEffect(() => {
    const unsubscribe = subscribeToStore(refresh);
    return () => unsubscribe();
  }, []);

  const issues = useMemo(() => getIssues({}), [tick]);
  
  const statusGroups = useMemo(() => {
    const counts = {
      pending: issues.filter(i => i.status === "community_review" || i.status === "ai_validated" || i.status === "submitted").length,
      assigned: issues.filter(i => i.status === "assigned").length,
      progress: issues.filter(i => i.status === "in_progress").length,
      resolved: issues.filter(i => i.status === "resolved").length,
    };
    return counts;
  }, [issues]);

  const chartData = useMemo(() => [
    { name: "Pending", value: statusGroups.pending },
    { name: "Assigned", value: statusGroups.assigned },
    { name: "In Progress", value: statusGroups.progress },
    { name: "Resolved", value: statusGroups.resolved },
  ], [statusGroups]);

  return (
    <div className="space-y-10 animate-fade-in max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border/40 pb-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-primary font-black text-[10px] uppercase tracking-widest bg-primary/5 px-3 py-1 rounded-full border border-primary/10">
             <Activity className="h-3 w-3" /> Maintenance Propagation Cluster
          </div>
          <h1 className="text-4xl font-black tracking-tight text-foreground">Operational Progress</h1>
          <p className="text-muted-foreground font-medium max-w-lg">
             Temporal tracking of maintenance nodes from submission to institutional resolution.
          </p>
        </div>
        
        <div className="flex items-center gap-3">
           <div className="px-5 py-3 rounded-2xl bg-card/60 backdrop-blur-md border border-border/40 text-center min-w-[120px]">
              <div className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest mb-1">Efficiency</div>
              <div className="text-2xl font-black text-emerald-500 tabular-nums">92%</div>
           </div>
           <div className="px-5 py-3 rounded-2xl bg-slate-900 border-none text-center min-w-[120px] shadow-xl">
              <div className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">Active Latency</div>
              <div className="text-2xl font-black text-white tabular-nums">1.4h</div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Progress Pipeline Summary */}
        <Card className="lg:col-span-1 rounded-[32px] border-border/40 bg-card/60 backdrop-blur-xl shadow-xl overflow-hidden">
           <CardHeader className="p-8 border-b border-border/20">
              <CardTitle className="text-lg font-black flex items-center gap-2">
                 <LayoutList className="h-5 w-5 text-primary" /> Propagation Flow
              </CardTitle>
              <CardDescription className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Node lifecycle status</CardDescription>
           </CardHeader>
           <CardContent className="p-8 space-y-6">
              {chartData.map((d, i) => (
                <div key={d.name} className="space-y-2">
                   <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-widest">
                      <span className="text-muted-foreground">{d.name}</span>
                      <span className="text-foreground">{d.value}</span>
                   </div>
                   <div className="h-2.5 w-full bg-muted/30 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-1000" 
                        style={{ 
                          width: `${(d.value / issues.length) * 100}%`,
                          backgroundColor: COLORS[i % COLORS.length]
                        }} 
                      />
                   </div>
                </div>
              ))}
           </CardContent>
        </Card>

        {/* Visual Analytics */}
        <Card className="lg:col-span-2 rounded-[32px] border-border/40 bg-card/60 backdrop-blur-xl shadow-xl overflow-hidden p-8">
           <div className="h-full flex flex-col">
              <div className="flex items-center justify-between mb-8">
                 <div>
                    <h3 className="text-lg font-black flex items-center gap-2">
                       <Layers className="h-5 w-5 text-primary" /> Vector Analysis
                    </h3>
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Institutional resolution telemetry</p>
                 </div>
                 <Badge className="bg-primary/10 text-primary border-none text-[9px] font-black uppercase px-3 py-1">
                    REALTIME_SYNC
                 </Badge>
              </div>

              <div className="flex-1 min-h-[300px]">
                 <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                       <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                       <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900 }} />
                       <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900 }} />
                       <Tooltip cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 40px rgba(0,0,0,0.1)' }} />
                       <Bar dataKey="value" fill="#3b82f6" radius={[12, 12, 0, 0]} barSize={60} />
                    </BarChart>
                 </ResponsiveContainer>
              </div>
           </div>
        </Card>

        {/* Recent Propagation Activity */}
        <Card className="lg:col-span-3 rounded-[32px] border-border/40 bg-card/60 backdrop-blur-xl shadow-xl overflow-hidden">
           <CardHeader className="p-8 border-b border-border/20 flex flex-row items-center justify-between">
              <div>
                 <CardTitle className="text-lg font-black flex items-center gap-2">
                    <Zap className="h-5 w-5 text-amber-500" /> Propagation History
                 </CardTitle>
                 <CardDescription className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Latest status transitions across institutional nodes</CardDescription>
              </div>
              <Button variant="ghost" className="text-[10px] font-black uppercase tracking-widest h-10 px-4 rounded-xl border border-border/30 hover:bg-muted/50">
                 View Global Ledger
              </Button>
           </CardHeader>
           <CardContent className="p-0">
              <div className="divide-y divide-border/10">
                 {issues.slice(0, 5).map((issue, idx) => (
                    <div key={issue.id} className="p-8 hover:bg-primary/[0.02] transition-colors group cursor-pointer" onClick={() => setSelectedIssue(issue)}>
                       <div className="flex items-center justify-between gap-8">
                          <div className="flex items-center gap-4 flex-1">
                             <div className="h-12 w-12 rounded-2xl bg-muted/20 flex items-center justify-center text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-all">
                                <Hammer className="h-6 w-6" />
                             </div>
                             <div>
                                <h4 className="font-black text-sm text-foreground group-hover:translate-x-1 transition-transform">{issue.title}</h4>
                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">{(issue.building || "Campus Node").toUpperCase()} — LEVEL {issue.floor !== undefined && issue.floor !== null ? issue.floor : "GROUND"}</p>
                             </div>
                          </div>

                          <div className="flex items-center gap-12">
                             <div className="hidden md:flex flex-col items-end">
                                <span className="text-[9px] font-black text-muted-foreground/40 uppercase tracking-widest">Severity</span>
                                <Badge variant="outline" className={cn("text-[9px] font-black uppercase mt-1 px-2 border-none", SEVERITY_COLORS[issue.severity])}>
                                   {issue.severity}
                                </Badge>
                             </div>
                             
                             <div className="flex items-center gap-4 bg-muted/30 px-4 py-2 rounded-xl border border-border/20">
                                <span className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest">Protocol Shift</span>
                                <ArrowRight className="h-3 w-3 text-muted-foreground/40" />
                                <Badge className={cn("text-[9px] font-black uppercase px-2 py-0.5 border-none", STATUS_COLORS[issue.status])}>
                                   {issue.status}
                                </Badge>
                             </div>

                             <div className="h-10 w-10 flex items-center justify-center rounded-xl hover:bg-muted/50 transition-colors">
                                <ArrowRight className="h-4 w-4 text-primary" />
                             </div>
                          </div>
                       </div>
                    </div>
                 ))}
              </div>
           </CardContent>
        </Card>
      </div>

      {/* Incident Operational Details Hub Modal */}
      {selectedIssue && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
           <Card className="w-full max-w-2xl bg-card border-border/40 shadow-2xl rounded-[32px] overflow-hidden max-h-[90vh] overflow-y-auto">
              <div className="p-8 space-y-6">
                 {/* Modal Header */}
                 <div className="flex justify-between items-center pb-4 border-b border-border/20">
                    <div className="space-y-1">
                       <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 font-black text-[9px] uppercase tracking-widest">
                          <Activity className="h-3 w-3 animate-pulse" /> Incident Telemetry Ledger
                       </div>
                       <h3 className="text-xl font-black tracking-tight text-foreground uppercase">Anomaly Details Hub</h3>
                    </div>
                    <Button 
                      variant="ghost" size="icon" className="rounded-full hover:bg-muted" 
                      onClick={() => setSelectedIssue(null)}
                    >
                       <X className="h-5 w-5" />
                    </Button>
                 </div>

                 {/* Issue Info Grid */}
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                       <div>
                          <div className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest leading-none mb-1.5">Anomaly Node</div>
                          <h4 className="text-lg font-black text-foreground leading-tight">{selectedIssue.title}</h4>
                       </div>

                       <div className="grid grid-cols-2 gap-4">
                          <div>
                             <div className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest leading-none mb-1">Severity</div>
                             <Badge variant="outline" className={cn("text-[9px] font-black uppercase mt-1 px-2 border-none", (SEVERITY_COLORS as any)[selectedIssue.severity])}>
                                {selectedIssue.severity}
                             </Badge>
                          </div>
                          <div>
                             <div className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest leading-none mb-1">Protocol Status</div>
                             <Badge className={cn("text-[9px] font-black uppercase mt-1 px-2 border-none", (STATUS_COLORS as any)[selectedIssue.status])}>
                                {selectedIssue.status}
                             </Badge>
                          </div>
                       </div>

                       <div className="flex items-center gap-2 p-3.5 rounded-2xl bg-muted/40 border border-border/20">
                          <MapPin className="h-4 w-4 text-primary" />
                          <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                             {(selectedIssue.building || "Campus Node").toUpperCase()} — LEVEL {selectedIssue.floor !== undefined && selectedIssue.floor !== null ? selectedIssue.floor : "GROUND"}
                          </div>
                       </div>

                       <div>
                          <div className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest leading-none mb-2">Description Summary</div>
                          <p className="text-xs text-muted-foreground/80 font-medium leading-relaxed bg-muted/20 p-4 rounded-2xl border border-border/20">
                             {selectedIssue.description || "No further descriptive telemetry recorded for this node."}
                          </p>
                       </div>
                    </div>

                    {/* Timeline & Images */}
                    <div className="space-y-6">
                       {/* Images Section */}
                       <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                             <div className="text-[9px] font-black text-muted-foreground/60 uppercase tracking-widest">Anomaly Capture</div>
                             <div className="aspect-video rounded-2xl bg-muted/20 border border-border/20 overflow-hidden relative group">
                                {selectedIssue.imageUrl ? (
                                   <img src={selectedIssue.imageUrl} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                ) : (
                                   <div className="absolute inset-0 flex items-center justify-center text-muted-foreground/30">
                                      <ImageIcon className="h-6 w-6" />
                                   </div>
                                )}
                             </div>
                          </div>
                          <div className="space-y-1">
                             <div className="text-[9px] font-black text-muted-foreground/60 uppercase tracking-widest">Resolution Proof</div>
                             <div className="aspect-video rounded-2xl bg-muted/20 border border-border/20 overflow-hidden relative group">
                                {selectedIssue.resolutionImg ? (
                                   <img src={selectedIssue.resolutionImg} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                ) : (
                                   <div className="absolute inset-0 flex items-center justify-center text-muted-foreground/30 text-[9px] font-black uppercase tracking-wider text-center p-2">
                                      Pending Verification
                                   </div>
                                )}
                             </div>
                          </div>
                       </div>

                       {/* Timeline Section */}
                       <div className="space-y-3">
                          <div className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest">Operational Transitions Ledger</div>
                          <div className="space-y-3 border-l border-border/40 pl-4 ml-2">
                             {/* Transition 1: Submitted */}
                             <div className="relative">
                                <div className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-emerald-500" />
                                <div className="text-[10px] font-black text-foreground uppercase tracking-widest leading-none">Report Formulated</div>
                                <div className="text-[9px] font-bold text-muted-foreground/50 mt-0.5 uppercase tracking-wide">
                                   {selectedIssue.createdAt ? new Date(selectedIssue.createdAt).toLocaleDateString() : "Live Session"}
                                </div>
                             </div>

                             {/* Transition 2: Assigned */}
                             {selectedIssue.assignedStaffId && (
                                <div className="relative">
                                   <div className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-emerald-500" />
                                   <div className="text-[10px] font-black text-foreground uppercase tracking-widest leading-none">Technician Dispatched</div>
                                   <div className="text-[9px] font-bold text-muted-foreground/60 mt-1 uppercase tracking-wide flex items-center gap-1.5">
                                      <User className="h-3 w-3" /> {selectedIssue.assignedStaffName || "Sunil Kumar"}
                                   </div>
                                </div>
                             )}

                             {/* Transition 3: Resolved */}
                             {selectedIssue.status === "resolved" && (
                                <div className="relative">
                                   <div className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-indigo-500 animate-pulse" />
                                   <div className="text-[10px] font-black text-indigo-600 uppercase tracking-widest leading-none">AI Resolution Validated</div>
                                   <div className="text-[9px] font-bold text-indigo-500/60 mt-0.5 uppercase tracking-wide">
                                      Visual proof verified & locked
                                   </div>
                                </div>
                             )}
                          </div>
                       </div>
                    </div>
                 </div>

                 {/* Modal Footer */}
                 <div className="flex pt-4 border-t border-border/20">
                    <Button 
                      className="w-full h-12 rounded-2xl font-black text-xs uppercase tracking-widest bg-primary text-white hover:bg-primary/95" 
                      onClick={() => setSelectedIssue(null)}
                    >
                       Close Telemetry view
                    </Button>
                 </div>
              </div>
           </Card>
        </div>
      )}
    </div>
  );
}
