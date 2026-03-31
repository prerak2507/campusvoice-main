"use client";

import { useAuth } from "@/contexts/AuthContext";
import { getWarnings, getUsers, DEFAULT_SETTINGS } from "@/lib/mock-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/EmptyState";
import { ShieldAlert, ShieldCheck, AlertTriangle, Shield, Fingerprint, Lock, Scale, History, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function Warnings() {
  const { user } = useAuth();
  const currentUser = getUsers().find(u => u.id === user?.id);
  const warnings = getWarnings(user?.id || "");
  const count = currentUser?.warningCount || 0;
  const status = currentUser?.accountStatus || "active";

  const statusColors = {
    active: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
    at_risk: "bg-amber-500/10 text-amber-600 border-amber-500/20",
    restricted: "bg-orange-500/10 text-orange-600 border-orange-500/20",
    suspended: "bg-destructive/10 text-destructive border-destructive/20",
  };

  const statusLabels = {
    active: "OPTIMAL_STANDING",
    at_risk: "ELEVATED_RISK",
    restricted: "RESTRICTED_ACCESS",
    suspended: "ACCOUNT_SUSPENDED",
  };

  return (
    <div className="space-y-10 animate-fade-in max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border/40 pb-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-primary font-black text-[10px] uppercase tracking-widest bg-primary/5 px-3 py-1 rounded-full border border-primary/10">
             <Shield className="h-3 w-3" /> Compliance Verification System
          </div>
          <h1 className="text-4xl font-black tracking-tight text-foreground">Protocol Compliance</h1>
          <p className="text-muted-foreground font-medium max-w-lg">
             Review institutional warnings and verification status. Maintaining protocol integrity is essential for platform access.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Status Hub */}
        <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className={cn(
             "md:col-span-2 rounded-[32px] border-border/40 bg-card/60 backdrop-blur-xl shadow-2xl shadow-primary/5 overflow-hidden group",
             count > 0 ? "border-destructive/20" : "border-emerald-500/20"
          )}>
            <CardHeader className="px-8 pt-8">
              <CardTitle className="text-xl font-bold flex items-center gap-3">
                <div className={cn(
                  "h-10 w-10 rounded-2xl flex items-center justify-center shadow-inner",
                  count > 0 ? "bg-destructive/10 text-destructive" : "bg-emerald-500/10 text-emerald-500"
                )}>
                  {count > 0 ? <AlertTriangle className="h-6 w-6" /> : <ShieldCheck className="h-6 w-6" />}
                </div>
                Institutional Status
              </CardTitle>
            </CardHeader>
            <CardContent className="px-8 pb-8 space-y-6">
              <div className="flex flex-wrap items-center gap-4">
                <Badge className={cn("text-xs font-black px-4 py-2 rounded-xl border tabular-nums tracking-widest", statusColors[status])}>
                   {statusLabels[status]}
                </Badge>
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-muted/30 border border-border/40 text-xs font-bold text-muted-foreground uppercase tracking-widest">
                   <AlertCircle className="h-3.5 w-3.5" /> {count} Warnings Issued
                </div>
              </div>
              <p className="text-base text-muted-foreground font-medium leading-relaxed max-w-2xl">
                {count === 0 
                  ? "Your account maintains a perfect compliance record. Your reporting priority is set to 'Standard Institutional' with no restrictions."
                  : "Multiple protocol deviations have been recorded. Failure to comply with platform reporting policy may result in escalated restrictions or permanent lockout."}
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-[32px] border-border/40 bg-slate-900 text-white shadow-2xl overflow-hidden relative">
             <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-transparent opacity-50" />
             <CardHeader className="relative z-10 px-8 pt-8">
                <CardTitle className="text-xs font-black uppercase tracking-[0.3em] text-white/40">Threshold Analysis</CardTitle>
             </CardHeader>
             <CardContent className="relative z-10 px-8 pb-8 space-y-4">
               {DEFAULT_SETTINGS.warningThresholds.map((w, idx) => (
                 <div key={idx} className={cn(
                   "flex items-center justify-between p-3 rounded-2xl border transition-all",
                   count >= w.warnings ? "bg-white/10 border-white/20" : "bg-white/5 border-white/5 opacity-40"
                 )}>
                    <div className="flex items-center gap-3">
                       <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-xs font-black">{w.warnings}</div>
                       <div>
                          <p className="text-[10px] font-black uppercase tracking-widest text-white/90">{w.status}</p>
                          <p className="text-[8px] font-bold text-white/40 uppercase mt-0.5">{w.consequence}</p>
                       </div>
                    </div>
                    {count >= w.warnings && <Lock className="h-3 w-3 text-primary" />}
                 </div>
               ))}
             </CardContent>
          </Card>
        </div>

        {/* Warning Logs */}
        <Card className="lg:col-span-12 rounded-[32px] border-border/40 bg-card/60 backdrop-blur-xl shadow-2xl shadow-primary/5 overflow-hidden">
          <CardHeader className="px-8 pt-8 border-b border-border/40 pb-6 mb-2">
            <CardTitle className="text-lg font-bold flex items-center gap-3">
              <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <Scale className="h-4 w-4" />
              </div>
              Deviation Record Ledger
            </CardTitle>
            <CardDescription className="text-xs font-semibold font-mono uppercase tracking-widest ml-11">Incident Identification & Classification</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {warnings.length === 0 ? (
              <div className="py-24 flex flex-col items-center justify-center text-center px-8 animate-fade-in">
                 <div className="w-20 h-20 rounded-[32px] bg-emerald-500/10 flex items-center justify-center mb-6">
                    <ShieldCheck className="h-10 w-10 text-emerald-500" />
                 </div>
                 <h3 className="text-2xl font-black tracking-tight text-foreground">Clean Institutional Record</h3>
                 <p className="text-muted-foreground text-sm max-w-xs mt-2 font-medium">No policy violations detected. Your account is operating within optimal parameters.</p>
              </div>
            ) : (
              <div className="divide-y divide-border/20">
                {warnings
                  .sort((a, b) => new Date(b.issuedAt).getTime() - new Date(a.issuedAt).getTime())
                  .slice(0, 1)
                  .map((warning) => (
                    <div key={warning.id} className="group p-8 hover:bg-muted/10 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="flex items-start gap-5">
                         <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center flex-shrink-0 text-destructive shadow-sm group-hover:scale-110 transition-transform">
                            <AlertTriangle className="h-6 w-6" />
                         </div>
                         <div className="space-y-1">
                            <div className="flex items-center gap-3">
                               <Badge variant="destructive" className="text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg border-none">
                                  {warning.severity}_LEVEL_INCIDENT
                               </Badge>
                               <span className="text-[10px] font-black text-muted-foreground/40 tabular-nums uppercase tracking-widest font-mono">
                                  ID: {warning.id.substring(0, 8)}
                               </span>
                            </div>
                            <h4 className="text-lg font-black text-foreground tracking-tight group-hover:text-destructive transition-colors">{warning.reason}</h4>
                            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-2 flex items-center gap-2">
                               <Fingerprint className="h-3 w-3 text-primary/40" /> Issued by {warning.issuedBy} · Authority Node
                            </p>
                         </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground bg-muted/20 px-4 py-2 rounded-xl">
                             <History className="h-3.5 w-3.5" /> Latest Violation: {new Date(warning.issuedAt).toLocaleDateString()}
                          </div>
                      </div>
                    </div>
                ))}
              </div>
            )}

          </CardContent>
        </Card>
      </div>
    </div>
  );
}
