"use client";
// Force Next.js Turbopack compiler reload
import { useState, useEffect } from "react";
import { getIssues, Issue, SEVERITY_COLORS, STATUS_LABELS, STATUS_COLORS, endorseIssue, subscribeToStore } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, ShieldAlert, CheckCircle2, ArrowUpRight, Scale, Clock, MapPin, Users, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

export function Escalations() {
  const { user } = useAuth();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);

  const loadIssues = () => {
    setIssues(getIssues({ domain: "campus" }).filter(i => i.severity === "high" || i.severity === "critical"));
  };

  useEffect(() => {
    loadIssues();
    const unsubscribe = subscribeToStore(loadIssues);
    return () => unsubscribe();
  }, []);

  const handleEndorse = (id: string) => {
    const endorser = user?.name || "Academic Supervisor";
    const updated = endorseIssue(id, endorser);
    if (updated) {
      toast.success("Institutional Endorsement Recorded", {
        description: `Priority formally escalated by ${endorser}.`,
        className: "rounded-[20px] border-primary/20 bg-primary/5 font-bold"
      });
      loadIssues();
    }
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
                     <div className="flex items-center gap-3 col-span-2">
                       <Badge className={cn("text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border-none shadow-sm", STATUS_COLORS[issue.status])}>
                         {STATUS_LABELS[issue.status]}
                       </Badge>
                       <Badge variant="outline" className={cn("text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-background/50", SEVERITY_COLORS[issue.severity])}>
                         {issue.severity.toUpperCase()} INCIDENT
                       </Badge>
                       {issue.facultyEndorsed && (
                         <Badge className="text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-500/10 border-emerald-500/20 text-emerald-500 shadow-sm flex items-center gap-1">
                           🎓 Endorsed by {issue.facultyEndorser}
                         </Badge>
                       )}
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
                           <span>Reported by {issue.isAnonymous && user?.role !== "admin" ? "Anonymous" : issue.reporterName}</span>
                        </div>
                        <div className="flex items-center gap-2">
                           <Clock className="h-4 w-4 text-primary/60" />
                           <span>{new Date(issue.createdAt).toLocaleDateString()}</span>
                        </div>
                     </div>
                   </div>

                   <div className="flex flex-col sm:flex-row lg:flex-col gap-3 min-w-[240px]">
                     <Button 
                       className={cn(
                         "h-14 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-lg transition-all hover:scale-[1.02] flex items-center justify-center gap-3",
                         issue.facultyEndorsed
                           ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20 text-white cursor-default"
                           : "bg-primary hover:bg-primary/90 shadow-primary/20 text-white"
                       )}
                       onClick={() => !issue.facultyEndorsed && handleEndorse(issue.id)}
                       disabled={issue.facultyEndorsed}
                     >
                       <Scale className="h-4 w-4" /> {issue.facultyEndorsed ? "Protocol Endorsed" : "Endorse Protocol"}
                     </Button>
                     <Button 
                       variant="outline" 
                       className="h-14 rounded-2xl border-2 border-border/40 hover:bg-muted font-black text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3"
                       onClick={() => setSelectedIssue(issue)}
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
                         {issue.facultyEndorsed ? "3 Faculty Mentions • Prioritized on Academic Ledger" : "2 Faculty Mentions • High Academic Impact"}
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

      {/* Details Hub Modal */}
      {selectedIssue && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
           <Card className="w-full max-w-2xl bg-card border-border/40 shadow-2xl rounded-[32px] overflow-hidden">
              <div className="p-8 space-y-6 max-h-[90vh] overflow-y-auto custom-scrollbar">
                 <div className="flex justify-between items-center border-b border-border/40 pb-4">
                    <div className="flex items-center gap-2">
                       <AlertCircle className="h-5 w-5 text-primary" />
                       <h3 className="text-lg font-black tracking-tight uppercase">Incident Details Hub</h3>
                    </div>
                    <Button variant="ghost" size="icon" className="rounded-full h-8 w-8 text-muted-foreground hover:bg-muted animate-in duration-300" onClick={() => setSelectedIssue(null)}>
                       <X className="h-4 w-4" />
                    </Button>
                 </div>

                 {/* Issue Image & Content Grid */}
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Left: Incident Image & Geofence Map */}
                    <div className="space-y-4">
                       <div className="aspect-video w-full rounded-2xl overflow-hidden bg-muted border border-border/40 relative shadow-inner">
                          <img src={selectedIssue.imageUrl} className="h-full w-full object-cover animate-in fade-in duration-500" alt="Incident Evidence" />
                          <div className="absolute top-3 right-3 px-2 py-0.5 rounded bg-black/60 backdrop-blur-md text-[8px] font-black uppercase text-white tracking-widest border border-white/10">
                             Lighthouse Vision Active
                          </div>
                       </div>
                       
                       <div className="p-4 rounded-2xl bg-muted/20 border border-border/40 space-y-3">
                          <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Geofence Boundary</h4>
                          <div className="flex items-center justify-between text-xs font-semibold">
                             <span className="text-muted-foreground">Location Node</span>
                             <span className="text-foreground">{selectedIssue.building} (Floor {selectedIssue.floor})</span>
                          </div>
                          <div className="flex items-center justify-between text-xs font-semibold">
                             <span className="text-muted-foreground">Coordinates</span>
                             <span className="text-foreground font-mono">22.3039° N, 70.8022° E</span>
                          </div>
                       </div>
                    </div>

                    {/* Right: metadata & parameters */}
                    <div className="space-y-4 text-left">
                       <div>
                          <Badge className={cn("text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border-none shadow-sm mr-2", STATUS_COLORS[selectedIssue.status])}>
                            {STATUS_LABELS[selectedIssue.status]}
                          </Badge>
                          <Badge variant="outline" className={cn("text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-background/50", SEVERITY_COLORS[selectedIssue.severity])}>
                            {selectedIssue.severity.toUpperCase()}
                          </Badge>
                       </div>

                       <h4 className="text-xl font-black tracking-tight text-foreground leading-snug">{selectedIssue.title}</h4>
                       <p className="text-xs text-muted-foreground font-medium leading-relaxed">{selectedIssue.description}</p>

                       <div className="border-t border-border/20 pt-4 space-y-2 text-xs font-semibold">
                          <div className="flex justify-between">
                             <span className="text-muted-foreground">Reporter</span>
                             <span className="text-foreground">{selectedIssue.isAnonymous && user?.role !== "admin" ? "Anonymous" : selectedIssue.reporterName}</span>
                          </div>
                          <div className="flex justify-between">
                             <span className="text-muted-foreground">System Priority Score</span>
                             <span className="text-foreground font-bold text-primary">{selectedIssue.upvotes * 10 + 100} PTS</span>
                          </div>
                          <div className="flex justify-between">
                             <span className="text-muted-foreground">Reported Date</span>
                             <span className="text-foreground">{new Date(selectedIssue.createdAt).toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between">
                             <span className="text-muted-foreground">Endorsed Status</span>
                             {selectedIssue.facultyEndorsed ? (
                                <span className="text-emerald-500 font-bold uppercase text-[9px] px-2 py-0.5 bg-emerald-500/10 rounded-md">
                                   🎓 Endorsed by {selectedIssue.facultyEndorser}
                                </span>
                             ) : (
                                <span className="text-muted-foreground font-bold uppercase text-[9px] px-2 py-0.5 bg-muted rounded-md">
                                   Awaiting Endorsement
                                </span>
                             )}
                          </div>
                       </div>
                    </div>
                 </div>

                 {/* Action Bar */}
                 <div className="flex gap-3 border-t border-border/40 pt-4">
                    <Button variant="outline" className="flex-1 h-12 rounded-xl font-black text-xs uppercase tracking-widest border-border/60" onClick={() => setSelectedIssue(null)}>
                       Close Details
                    </Button>
                    {!selectedIssue.facultyEndorsed && (
                       <Button 
                         className="flex-1 h-12 rounded-xl font-black text-xs uppercase tracking-widest bg-indigo-600 hover:bg-indigo-700 shadow-xl shadow-indigo-600/20 text-white"
                         onClick={() => {
                           handleEndorse(selectedIssue.id);
                           setSelectedIssue(null);
                         }}
                       >
                          Endorse Protocol
                       </Button>
                    )}
                 </div>
              </div>
           </Card>
        </div>
      )}
    </div>
  );
}
