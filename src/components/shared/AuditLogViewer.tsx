"use client";

import { useState } from "react";
import { AuditLog, UserRole } from "@/types/roles";
import { getAuditLogs } from "@/lib/mock-data";
import { useAuth } from "@/contexts/AuthContext";
import { ScrollText, Search, Shield, Filter, CalendarClock, Clock, Activity, UserCog, AlertCircle, Fingerprint, Bot, BrainCircuit } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { formatDistanceToNow } from "date-fns";

export const AuditLogViewer = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "all">("all");
  const [actionFilter, setActionFilter] = useState<string>("all");
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [aiReport, setAiReport] = useState<any>(null);

  const runAiDiagnosis = () => {
    setIsScanning(true);
    setScanProgress(0);
    setAiReport(null);
    const interval = setInterval(() => {
      setScanProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          setIsScanning(false);
          setAiReport({
            status: "Optimal",
            criticalAnomalies: 0,
            warnings: 2,
            summary: "Weekly systemic ledger analysis completed. Structural integrity is intact. 94% of reported anomalies were successfully mitigated. Minor latency detected during peak shift handovers.",
            recommendation: "Consider automating off-hours perimeter checks using Vision AI models."
          });
          return 100;
        }
        return p + 5;
      });
    }, 100);
  };

  // Admins see all logs, developers see all logs but might prefer tech focus.
  const logs = getAuditLogs() as AuditLog[];

  const filteredLogs = logs.filter((log) => {
    const matchesSearch = 
      log.actorName.toLowerCase().includes(searchQuery.toLowerCase()) || 
      log.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.action.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesRole = roleFilter === "all" || log.actorRole === roleFilter;
    const matchesAction = actionFilter === "all" || log.action.includes(actionFilter);

    return matchesSearch && matchesRole && matchesAction;
  });

  const getActionIcon = (action: string) => {
    if (action.includes("user_") || action.includes("admin_")) return <UserCog className="w-4 h-4" />;
    if (action.includes("campus_") || action.includes("settings_")) return <Activity className="w-4 h-4" />;
    if (action.includes("issue_")) return <AlertCircle className="w-4 h-4" />;
    return <Fingerprint className="w-4 h-4" />;
  };

  const getRoleBadgeColor = (role: UserRole) => {
    switch (role) {
      case "developer": return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
      case "admin": return "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800";
      case "warden": return "bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-400 dark:border-purple-800";
      case "staff": return "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800";
      case "faculty": return "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800";
      case "hosteller": return "bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-400 dark:border-indigo-800";
      default: return "bg-info/10 text-info border-info/20";
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground flex items-center gap-3">
            <ScrollText className="w-8 h-8 text-primary" />
            Cryptographic Audit Logs
          </h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium">Immutable trace of all critical actions and origin signatures.</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="px-3 py-1.5 flex items-center gap-2 border-primary/20 bg-primary/5 text-primary">
            <Shield className="w-4 h-4" />
            <span className="font-semibold">{logs.length} Cryptographic Events</span>
          </Badge>
          
          <Dialog open={isAiModalOpen} onOpenChange={setIsAiModalOpen}>
            <DialogTrigger asChild>
              <Button onClick={runAiDiagnosis} className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/20 font-bold rounded-xl px-5">
                <Bot className="w-4 h-4" /> Weekly AI Diagnosis
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md bg-card/95 backdrop-blur-2xl border-indigo-500/20 rounded-[32px] overflow-hidden">
              <DialogHeader>
                <DialogTitle className="text-2xl font-black flex items-center gap-3 text-indigo-500">
                  <BrainCircuit className="w-6 h-6" /> Systemic Ledger Analysis
                </DialogTitle>
                <DialogDescription className="font-semibold text-muted-foreground">
                  AI-driven verification of global audit trails to detect anomalies, security threats, and performance regressions.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6 py-6">
                {isScanning ? (
                  <div className="space-y-4 animate-pulse">
                     <div className="flex justify-between items-center text-xs font-bold uppercase tracking-widest text-indigo-500">
                       <span>Processing Crytographic Graph...</span>
                       <span>{scanProgress}%</span>
                     </div>
                     <Progress value={scanProgress} className="h-3 bg-indigo-500/20" />
                     <p className="text-[10px] text-muted-foreground italic text-center font-mono">Running behavior heuristics on {logs.length} actions...</p>
                  </div>
                ) : aiReport ? (
                  <div className="space-y-4 animate-in zoom-in-95 duration-500">
                     <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-3">
                       <h4 className="text-[10px] font-black uppercase tracking-widest text-emerald-500">Protocol Status</h4>
                       <p className="text-2xl font-black text-foreground">{aiReport.status}</p>
                     </div>
                     <div className="grid grid-cols-2 gap-4">
                       <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                         <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Anomalies</p>
                         <p className="text-xl font-black text-white">{aiReport.criticalAnomalies}</p>
                       </div>
                       <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                         <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Warnings</p>
                         <p className="text-xl font-black text-amber-500">{aiReport.warnings}</p>
                       </div>
                     </div>
                     <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                       <p className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Executive Summary</p>
                       <p className="text-sm font-medium leading-relaxed">{aiReport.summary}</p>
                     </div>
                     <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 space-y-2">
                       <p className="text-[10px] font-black uppercase tracking-widest text-primary">AI Recommendation</p>
                       <p className="text-xs font-bold leading-relaxed">{aiReport.recommendation}</p>
                     </div>
                  </div>
                ) : null}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card className="border-border/50 shadow-sm bg-card/50 backdrop-blur-xl">
        <CardHeader className="bg-muted/30 pb-4 border-b border-border/50">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search actor, action, or details..." 
                className="pl-9 bg-background/50 border-border/50 focus-visible:ring-primary/20"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex w-full md:w-auto gap-3">
              <div className="flex items-center gap-2 bg-background/50 border border-border/50 rounded-md px-3 py-1.5">
                <Filter className="w-4 h-4 text-muted-foreground" />
                <select 
                  className="bg-transparent text-sm focus:outline-none cursor-pointer font-medium"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value as UserRole | "all")}
                >
                  <option value="all">All Roles</option>
                  <option value="developer">Developer</option>
                  <option value="admin">Admin</option>
                  <option value="warden">Warden</option>
                  <option value="faculty">Faculty</option>
                  <option value="staff">Staff</option>
                </select>
              </div>
              <div className="flex items-center gap-2 bg-background/50 border border-border/50 rounded-md px-3 py-1.5">
                <Activity className="w-4 h-4 text-muted-foreground" />
                <select 
                  className="bg-transparent text-sm focus:outline-none cursor-pointer font-medium"
                  value={actionFilter}
                  onChange={(e) => setActionFilter(e.target.value)}
                >
                  <option value="all">All Actions</option>
                  <option value="user_">User Ops</option>
                  <option value="campus_">Campus Ops</option>
                  <option value="settings_">System Ops</option>
                  <option value="issue_">Issue Ops</option>
                </select>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border/50">
            {filteredLogs.map((log) => (
              <div key={log.id} className="p-4 sm:p-6 hover:bg-muted/10 transition-colors flex flex-col sm:flex-row gap-4 sm:gap-6 group">
                {/* Event Signature */}
                <div className="shrink-0 flex items-start gap-3 w-full sm:w-1/4">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex flex-col items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors shrink-0">
                    {getActionIcon(log.action)}
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-sm font-semibold truncate text-foreground flex items-center gap-2">
                      <span className="opacity-50 text-xs font-mono">{log.id.substring(0, 4)}</span>
                      {log.action.replace("_", " ")}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5 font-medium">
                      <CalendarClock className="w-3.5 h-3.5" />
                      {new Date(log.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                </div>

                {/* Actor & Entity */}
                <div className="shrink-0 flex items-center sm:items-start flex-row sm:flex-col gap-2 w-full sm:w-1/4">
                  <Badge variant="outline" className={`capitalize shadow-sm border ${getRoleBadgeColor(log.actorRole)}`}>
                    <Shield className="w-3 h-3 mr-1" />
                    {log.actorName}
                  </Badge>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium bg-muted/30 px-2 py-1 rounded-md border border-border/50 w-fit">
                    <Fingerprint className="w-3 h-3" />
                    Target: {log.targetEntity} <span className="opacity-50 font-mono">({log.targetId.substring(0, 6)})</span>
                  </div>
                </div>

                {/* Details */}
                <div className="flex-1 flex flex-col justify-center">
                  <p className="text-sm text-foreground/80 font-medium leading-relaxed bg-background/50 border border-border/30 rounded-lg p-3">
                    {log.details}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2 flex justify-end gap-1.5 items-center font-medium">
                    <Clock className="w-3.5 h-3.5" />
                    {formatDistanceToNow(new Date(log.timestamp), { addSuffix: true })}
                  </p>
                </div>
              </div>
            ))}

            {filteredLogs.length === 0 && (
              <div className="p-12 text-center flex flex-col items-center justify-center">
                <Shield className="w-12 h-12 text-muted-foreground/30 mb-4" />
                <h3 className="text-lg font-bold text-foreground">No cryptographic events found</h3>
                <p className="text-muted-foreground text-sm font-medium mt-1">Adjust your filters to query the ledger.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
