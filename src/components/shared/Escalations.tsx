"use client";

import { useState } from "react";
import { getIssues, Issue, SEVERITY_COLORS, STATUS_LABELS, STATUS_COLORS } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, ShieldAlert, CheckCircle2, ArrowUpRight, Scale, Clock, MapPin, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export function Escalations() {
  const [issues, setIssues] = useState<Issue[]>(() => 
    getIssues({ domain: "campus" }).filter(i => i.severity === "high" || i.severity === "critical")
  );

  const handleEndorse = (id: string) => {
    toast.success("Institutional Endorsement Recorded", {
      description: "Priority uplifted to Academic Board level.",
      className: "rounded-[20px] border-primary/20 bg-primary/5 font-bold"
    });
    // In a real app, this would update the issue metadata
  };

  return (
    <div className="space-y-10 animate-fade-in max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border/40 pb-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-destructive font-black text-[10px] uppercase tracking-widest bg-destructive/5 px-3 py-1 rounded-full border border-destructive/10">
             <ShieldAlert className="h-3 w-3" /> Critical Response Matrix
          </div>
          <h1 className="text-4xl font-black tracking-tight text-foreground">Academic Escalations</h1>
          <p className="text-muted-foreground font-medium max-w-lg">
             High-impact infrastructure failures requiring formal faculty endorsement and systemic prioritization.
          </p>
        </div>
        
        <div className="flex -space-x-3">
           {[1,2,3,4].map(i => (
             <div key={i} className="h-12 w-12 rounded-2xl border-4 border-background bg-slate-200 dark:bg-slate-800 overflow-hidden shadow-xl ring-1 ring-black/5">
                <img src={`https://i.pravatar.cc/150?u=fac${i}`} className="h-full w-full object-cover" alt="Faculty" />
             </div>
           ))}
           <div className="h-12 w-12 rounded-2xl border-4 border-background bg-primary/10 flex items-center justify-center text-[10px] font-black text-primary backdrop-blur-md shadow-xl ring-1 ring-black/5">
              +12
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {issues.length > 0 ? (
          issues.map((issue, idx) => (
            <Card 
              key={issue.id} 
              className="group relative overflow-hidden border-border/40 bg-card/40 backdrop-blur-xl rounded-[32px] hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 hover:-translate-y-1"
              style={{ animationDelay: `${idx * 0.1}s` }}
            >
              {/* Severity Side Bar */}
              <div className={cn("absolute left-0 top-0 bottom-0 w-2", SEVERITY_COLORS[issue.severity].split(' ')[0])} />
              
              <CardContent className="p-8">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                  <div className="flex-1 space-y-4">
                    <div className="flex items-center gap-3">
                      <Badge className={cn("text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border-none shadow-sm", STATUS_COLORS[issue.status])}>
                        {STATUS_LABELS[issue.status]}
                      </Badge>
                      <Badge variant="outline" className={cn("text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-background/50", SEVERITY_COLORS[issue.severity])}>
                        {issue.severity.toUpperCase()} INCIDENT
                      </Badge>
                    </div>

                    <div>
                      <h3 className="text-2xl font-black tracking-tight text-foreground group-hover:text-primary transition-colors leading-tight mb-2">
                        {issue.title}
                      </h3>
                      <p className="text-sm text-muted-foreground font-medium leading-relaxed max-w-2xl">
                        {issue.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-6 text-[10px] font-bold text-muted-foreground uppercase tracking-widest pt-2">
                       <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-primary/60" />
                          <span>{issue.building} ({issue.floor})</span>
                       </div>
                       <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-primary/60" />
                          <span>Reported by {issue.reporterName}</span>
                       </div>
                       <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-primary/60" />
                          <span>{new Date(issue.createdAt).toLocaleDateString()}</span>
                       </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row lg:flex-col gap-3 min-w-[240px]">
                    <Button 
                      className="h-14 rounded-2xl bg-primary hover:bg-primary/90 text-white font-black text-xs uppercase tracking-[0.2em] shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] flex items-center justify-center gap-3"
                      onClick={() => handleEndorse(issue.id)}
                    >
                      <Scale className="h-4 w-4" /> Endorse Protocol
                    </Button>
                    <Button 
                      variant="outline" 
                      className="h-14 rounded-2xl border-2 border-border/40 hover:bg-muted font-black text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3"
                    >
                      <ArrowUpRight className="h-4 w-4" /> Details Hub
                    </Button>
                  </div>
                </div>

                {/* Impact Indicator */}
                <div className="mt-8 pt-6 border-t border-border/20 flex items-center justify-between">
                   <div className="flex items-center gap-4">
                      <div className="flex -space-x-2">
                        {[1,2].map(i => (
                          <div key={i} className="h-6 w-6 rounded-full border-2 border-background bg-slate-200" />
                        ))}
                      </div>
                      <span className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest">
                         2 Faculty Mentions • High Academic Impact
                      </span>
                   </div>
                   <div className="flex items-center gap-2 text-[10px] font-black text-primary uppercase tracking-widest">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Stability Verified
                   </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="py-24 flex flex-col items-center text-center">
             <div className="w-20 h-20 rounded-[32px] bg-emerald-500/5 flex items-center justify-center mb-6">
                <AlertCircle className="h-10 w-10 text-emerald-500/20" />
             </div>
             <h3 className="text-2xl font-black text-foreground tracking-tight">System Integrity Maximum</h3>
             <p className="text-muted-foreground font-medium mt-2">No high-severity escalations pending institutional review.</p>
          </div>
        )}
      </div>
    </div>
  );
}
