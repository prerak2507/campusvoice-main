"use client";

import { useAuth } from "@/contexts/AuthContext";
import { getTrustHistory, getUsers, DEFAULT_SETTINGS } from "@/lib/mock-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/EmptyState";
import { Award, TrendingUp, History, Info, ExternalLink, Sparkles, ShieldCheck, Zap, Target, AlertCircle, Clock } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export function TrustRewards() {
  const { user } = useAuth();
  const currentUser = getUsers().find(u => u.id === user?.id);
  const history = getTrustHistory(user?.id || "");
  const points = currentUser?.trustPoints || 0;

  const getStanding = (p: number) => {
    if (p < 20) return { label: "Restricted Node", color: "text-destructive", bg: "bg-destructive/10" };
    if (p < 40) return { label: "Probationary Status", color: "text-orange-500", bg: "bg-orange-500/10" };
    if (p < 80) return { label: "Validated Citizen", color: "text-primary", bg: "bg-primary/10" };
    return { label: "Exceptional Guardian", color: "text-emerald-500", bg: "bg-emerald-500/10" };
  };

  const standing = getStanding(points);

  return (
    <div className="space-y-10 animate-fade-in max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border/40 pb-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-primary font-black text-[10px] uppercase tracking-widest bg-primary/5 px-3 py-1 rounded-full border border-primary/10">
             <ShieldCheck className="h-3 w-3" /> Integrity Metrics Hub
          </div>
          <h1 className="text-4xl font-black tracking-tight text-foreground">Trust & Reputation</h1>
          <p className="text-muted-foreground font-medium max-w-lg">
             Your impact on campus governance is quantified through verified incident contributions and community validation.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Trust Score Card */}
        <Card className="lg:col-span-1 rounded-[32px] border-border/40 bg-card/60 backdrop-blur-xl shadow-2xl shadow-primary/5 overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/50 via-primary to-primary/50" />
          <CardHeader className="text-center pt-10">
            <div className="w-16 h-16 rounded-3xl bg-primary/10 flex items-center justify-center mx-auto mb-4 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">
              <Award className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground">Governance Rank</CardTitle>
          </CardHeader>
          <CardContent className="text-center pb-10">
            <div className="text-7xl font-black tracking-tighter text-foreground mb-4 tabular-nums">
               {points}
               <span className="text-xl text-muted-foreground">/100</span>
            </div>
            <div className={cn("inline-flex items-center gap-2 px-4 py-1.5 rounded-full font-black text-[10px] uppercase tracking-widest mb-8 shadow-sm", standing.bg, standing.color)}>
               <Sparkles className="h-3 w-3" />
               {standing.label}
            </div>
            <div className="px-6">
               <Progress value={Math.min(points, 100)} className="h-3 bg-muted/40 rounded-full" />
               <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-4">
                  Next Protocol Level: {Math.ceil(points/20)*20}
               </p>
            </div>
          </CardContent>
        </Card>

        {/* Algorithm Card */}
        <Card className="lg:col-span-2 rounded-[32px] border-border/40 bg-card/60 backdrop-blur-xl shadow-2xl shadow-primary/5">
          <CardHeader className="px-8 pt-8">
            <CardTitle className="text-lg font-bold flex items-center gap-3">
              <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center">
                <Target className="h-4 w-4 text-primary" />
              </div>
              Trust Algorithm
            </CardTitle>
          </CardHeader>
          <CardContent className="px-8 pb-8">
            <p className="text-sm text-muted-foreground font-medium mb-8 leading-relaxed">
               Points determine your reporting quota and validation weight. All participants established with a baseline of 50.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               {[
                 { label: "Routine Validation", val: "+2 to +4", type: "pos" },
                 { label: "Critical Escalation", val: "+6 to +10", type: "pos" },
                 { label: "Protocol Deviation", val: "-8 Points", type: "neg" },
                 { label: "System Manipulation", val: "-15 Points", type: "neg" }
               ].map((item, idx) => (
                 <div key={idx} className="flex items-center justify-between p-4 rounded-2xl bg-muted/30 border border-border/30 hover:border-primary/20 transition-colors">
                    <span className="text-[10px] font-black uppercase tracking-widest text-foreground">{item.label}</span>
                    <span className={cn("text-xs font-black tabular-nums font-mono", item.type === 'pos' ? 'text-primary' : 'text-destructive')}>
                       {item.val}
                    </span>
                 </div>
               ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-[32px] border-border/40 bg-card/60 backdrop-blur-xl shadow-2xl shadow-primary/5">
        <CardHeader className="px-8 pt-8 flex flex-row items-center justify-between border-b border-border/40 pb-6 mb-2">
          <div className="space-y-1">
            <CardTitle className="text-lg font-bold flex items-center gap-3">
              <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center">
                <History className="h-4 w-4 text-primary" />
              </div>
              Reputation Ledger
            </CardTitle>
            <CardDescription className="text-xs font-medium font-mono uppercase tracking-widest ml-11">Immutable Transaction History</CardDescription>
          </div>
          <Badge variant="outline" className="rounded-xl px-4 py-1.5 bg-background border-border/50 text-[10px] font-black uppercase tracking-widest">
             {history.length} Record Entries
          </Badge>
        </CardHeader>
        <CardContent className="p-0">
          {history.length === 0 ? (
            <div className="py-20 flex flex-col items-center">
               <TrendingUp className="h-12 w-12 text-muted-foreground/20 mb-4" />
               <p className="text-sm font-bold text-muted-foreground">No transaction data detected.</p>
            </div>
          ) : (
            <div className="divide-y divide-border/20">
              {history.map((entry) => (
                <div key={entry.id} className="flex items-center justify-between py-5 px-8 hover:bg-muted/10 transition-colors group">
                  <div className="flex items-center gap-5">
                    <div className={cn(
                      "w-10 h-10 rounded-2xl flex items-center justify-center shadow-sm",
                      entry.points > 0 ? "bg-primary/5 text-primary" : "bg-destructive/5 text-destructive"
                    )}>
                       {entry.points > 0 ? <Zap className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                    </div>
                    <div>
                      <p className="text-sm font-black text-foreground tracking-tight group-hover:text-primary transition-colors">{entry.action}</p>
                      <div className="flex items-center gap-3 mt-1 underline-offset-4 decoration-primary/20">
                        <span className="text-[10px] font-bold text-muted-foreground flex items-center gap-1">
                           <Clock className="h-3 w-3" /> {new Date(entry.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} · {new Date(entry.timestamp).toLocaleDateString()}
                        </span>
                        {entry.issueId && (
                           <button className="text-[9px] font-black uppercase tracking-widest text-primary flex items-center gap-1 hover:underline">
                              <ExternalLink className="h-3 w-3" /> Node Details
                           </button>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className={cn(
                    "text-lg font-black font-mono tabular-nums px-4 py-1.5 rounded-2xl border transition-all",
                    entry.points > 0 
                      ? "bg-primary/5 text-primary border-primary/20 group-hover:bg-primary group-hover:text-white" 
                      : "bg-destructive/5 text-destructive border-destructive/20 group-hover:bg-destructive group-hover:text-white"
                  )}>
                    {entry.points > 0 ? "+" : ""}{entry.points}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
