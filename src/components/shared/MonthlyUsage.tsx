"use client";

import { useAuth } from "@/contexts/AuthContext";
import { getUsers, subscribeToStore } from "@/lib/mock-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Gauge, CalendarDays, AlertCircle, Zap, Activity, Battery, BarChart3, Info } from "lucide-react";
import { format, endOfMonth, differenceInDays } from "date-fns";
import { cn } from "@/lib/utils";

import { useState, useEffect } from "react";

export function MonthlyUsage() {
  const { user } = useAuth();
  const [, setTick] = useState(0);
  const currentUser = getUsers().find(u => u.id === user?.id);

  useEffect(() => {
    return subscribeToStore(() => setTick(t => t + 1));
  }, []);

  if (!currentUser) return null;

  const used = currentUser.monthlyReportsUsed;
  const limit = currentUser.monthlyReportLimit;
    const percentage = (used / limit) * 100;
  const displayPercentage = Math.min(percentage, 100);
  const remaining = Math.max(0, limit - used);
  const daysLeft = differenceInDays(endOfMonth(new Date()), new Date());
  
  const getIntensity = (p: number) => {
    if (p >= 100) return "text-destructive shadow-destructive/20 bg-destructive/10 border-destructive/20";
    if (p >= 80) return "text-orange-500 shadow-orange-500/20 bg-orange-500/10 border-orange-500/20";
    return "text-primary shadow-primary/20 bg-primary/10 border-primary/20";
  };

  const intensity = getIntensity(percentage);

  return (
    <div className="space-y-10 animate-fade-in max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border/40 pb-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-primary font-black text-[10px] uppercase tracking-widest bg-primary/5 px-3 py-1 rounded-full border border-primary/10">
             <Activity className="h-3 w-3" /> System Resource Monitor
          </div>
          <h1 className="text-4xl font-black tracking-tight text-foreground">Operational Quota</h1>
          <p className="text-muted-foreground font-medium max-w-lg">
             Monitor your institutional resource allocation and submission bandwidth for the current reporting cycle.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Usage Gauge */}
        <Card className="lg:col-span-2 rounded-[32px] border-border/40 bg-card/60 backdrop-blur-xl shadow-2xl shadow-primary/5 overflow-hidden group">
          <CardHeader className="px-8 pt-10">
            <div className="flex items-center justify-between">
               <CardTitle className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground flex items-center gap-2">
                  <Gauge className="h-3.5 w-3.5" /> Bandwidth Allocation
               </CardTitle>
               <div className={cn("px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border animate-pulse", intensity)}>
                  {percentage >= 100 ? "CRITICAL_LIMIT" : percentage >= 80 ? "NEAR_CAPACITY" : "OPTIMAL_FLOW"}
               </div>
            </div>
          </CardHeader>
          <CardContent className="px-8 pb-10 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
               <div className="space-y-1">
                  <div className="text-7xl font-black tracking-tighter text-foreground tabular-nums">
                     {Math.min(used, limit)}<span className="text-3xl text-muted-foreground/30 ml-2">/ {limit}</span>
                  </div>
                  <p className="text-xs font-black text-muted-foreground/60 uppercase tracking-widest ml-1">Reports Consumed in Cycle</p>
               </div>
               <div className="text-right">
                  <div className="text-4xl font-black text-primary/80 tabular-nums">{displayPercentage.toFixed(0)}%</div>
                  <p className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-widest">Total Saturation</p>
               </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between items-end text-[10px] font-black text-muted-foreground/40 uppercase tracking-[0.2em] mb-1">
                <span>0_START</span>
                <span>MAX_QUOTA_{limit}</span>
              </div>
              <div className="h-4 w-full bg-muted/30 rounded-full overflow-hidden border border-border/20 p-1">
                 <div 
                   className={cn("h-full rounded-full transition-all duration-1000", percentage >= 100 ? "bg-destructive" : percentage >= 80 ? "bg-orange-500" : "bg-primary")} 
                   style={{ width: `${displayPercentage}%` }}
                 />
              </div>
            </div>

            {used >= limit ? (
              <div className="flex items-start gap-4 text-sm bg-destructive/5 text-destructive p-5 rounded-2xl border border-destructive/10 animate-shake">
                <AlertCircle className="h-6 w-6 shrink-0" />
                <div className="space-y-1">
                   <p className="font-black uppercase text-[10px] tracking-widest">Quota Depleted</p>
                   <p className="text-xs font-medium text-destructive/80">Protocol submission access disabled until next cycle reset. Peer validation (voting) remains operative.</p>
                </div>
              </div>
            ) : remaining <= 2 ? (
              <div className="flex items-start gap-4 text-sm bg-orange-500/5 text-orange-600 p-5 rounded-2xl border border-orange-500/10 transition-all">
                <Zap className="h-6 w-6 shrink-0" />
                <div className="space-y-1">
                   <p className="font-black uppercase text-[10px] tracking-widest">Low Bandwidth Warning</p>
                   <p className="text-xs font-medium text-orange-600/80">Only {remaining} allocations left. Prioritize high-impact institutional incidents.</p>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-4 text-sm bg-primary/5 text-primary p-5 rounded-2xl border border-primary/10">
                <Activity className="h-6 w-6 shrink-0" />
                <div className="space-y-1">
                   <p className="font-black uppercase text-[10px] tracking-widest">System Operative</p>
                   <p className="text-xs font-medium text-primary/80">You have {remaining} report allocations remaining. All systems reporting normal flow.</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Temporal Stats */}
        <div className="space-y-8">
           <Card className="rounded-[32px] border-border/40 bg-card/60 backdrop-blur-xl p-8 shadow-xl">
             <div className="space-y-6">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                      <CalendarDays className="h-5 w-5" />
                   </div>
                   <div>
                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Temporal Cycle</p>
                      <p className="text-lg font-black text-foreground">{format(new Date(), "MMMM yyyy")}</p>
                   </div>
                </div>

                <div className="divide-y divide-border/20">
                   <div className="py-4 flex justify-between items-center text-xs font-bold text-muted-foreground/60 uppercase tracking-widest">
                      <span>Cycle Reset</span>
                      <span className="text-foreground">{format(endOfMonth(new Date()), "MMM dd")}</span>
                   </div>
                   <div className="py-4 flex justify-between items-center text-xs font-bold text-muted-foreground/60 uppercase tracking-widest">
                      <span>Time Remaining</span>
                      <span className="text-foreground">{daysLeft} Days</span>
                   </div>
                   <div className="py-4 flex justify-between items-center text-xs font-bold text-muted-foreground/60 uppercase tracking-widest">
                      <span>Status</span>
                      <span className="text-emerald-500 flex items-center gap-1.5 font-black">
                         <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                         SYNCED
                      </span>
                   </div>
                </div>
             </div>
           </Card>

           <Card className="rounded-[32px] border-border/40 bg-slate-900 border-none p-8 text-white relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-transparent opacity-50 transition-opacity group-hover:opacity-70" />
              <div className="relative z-10 space-y-4">
                 <div className="flex items-center justify-between">
                    <Info className="h-5 w-5 text-white/40" />
                    <BarChart3 className="h-5 w-5 text-white/20" />
                 </div>
                 <h4 className="text-sm font-black uppercase tracking-widest">Quota Policy</h4>
                 <p className="text-[10px] leading-relaxed text-white/50 font-medium font-mono uppercase">
                    * QUOTA_LIMIT applies to Student/Hosteller nodes. all submissions including (AI_REJECTED) consume bandwidth to prioritize quality throughput.
                 </p>
              </div>
           </Card>
        </div>
      </div>
    </div>
  );
}
