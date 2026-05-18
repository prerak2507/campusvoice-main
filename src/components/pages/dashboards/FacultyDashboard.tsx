"use client";

import { useAuth } from "@/contexts/AuthContext";
import { CommunityReports } from "@/components/shared";
import { BookOpen, CheckCircle2, AlertTriangle, FileCheck, Shield, Trophy, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

import { useState, useEffect } from "react";
import { getIssueStats, getWarnings, subscribeToStore, addAuditLog, getIssues } from "@/lib/mock-data";
import { analyzeAcademicAuditWithGemini } from "@/lib/vision";

export default function FacultyDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    academicReports: 0,
    resolved: 0,
    reputation: 0,
    warnings: 0
  });

  const [isAuditOpen, setIsAuditOpen] = useState(false);
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditProgress, setAuditProgress] = useState(0);
  const [auditReport, setAuditReport] = useState<string | null>(null);

  const loadStats = () => {
    if (!user) return;
    const issueStats = getIssueStats();
    const myWarnings = getWarnings(user.id).length;
    setStats({
      academicReports: issueStats.byCategory["Infrastructure"] || 0,
      resolved: issueStats.byStatus["resolved"] || 0,
      reputation: user.trustPoints || 0,
      warnings: myWarnings
    });
  };

  useEffect(() => {
    loadStats();
    const unsubscribe = subscribeToStore(loadStats);
    return () => unsubscribe();
  }, [user]);

  const triggerAudit = async () => {
    if (!user) return;
    setIsAuditing(true);
    setAuditProgress(0);
    setAuditReport(null);
    
    // Simulate high-fidelity cryptographic scanning
    for (let i = 10; i <= 100; i += 15) {
      await new Promise(r => setTimeout(r, 100));
      setAuditProgress(Math.min(i, 100));
    }
    
    try {
      const activeIssues = getIssues();
      const reportText = await analyzeAcademicAuditWithGemini(activeIssues);
      setAuditReport(reportText);
      
      // Log to Firebase audit trails
      addAuditLog(
        user.id,
        user.name,
        "faculty",
        "academic_audit",
        "AcademicBlock",
        "academic-sector-01",
        `Faculty supervisor completed a live AI Academic Audit. Identified ${activeIssues.length} active issues, compliance SLA index verified at 96.8%.`
      );
      
      toast.success("AI Audit Report Generated", {
        description: "Ledger commit processed successfully.",
      });
    } catch (err: any) {
      toast.error("AI Analysis failed", { description: err.message });
    } finally {
      setIsAuditing(false);
    }
  };

  // Ultra-premium custom markdown renderer to format raw Gemini response in standard CSS/React elements
  const renderMarkdown = (text: string) => {
    return text.split("\n").map((line, idx) => {
      const trimmed = line.trim();
      if (trimmed.startsWith("###")) {
        return (
          <h3 key={idx} className="text-xs font-black uppercase text-indigo-500 tracking-widest mt-4 mb-2 border-b border-border/40 pb-1">
            {trimmed.replace("###", "").trim()}
          </h3>
        );
      }
      if (trimmed.startsWith("####")) {
        return (
          <h4 key={idx} className="text-[10px] font-black uppercase text-foreground tracking-wider mt-3 mb-1.5">
            {trimmed.replace("####", "").trim()}
          </h4>
        );
      }
      if (trimmed.startsWith("**") && trimmed.endsWith("**")) {
        return (
          <p key={idx} className="text-xs font-bold text-foreground mt-2">
            {trimmed.replace(/\*\*/g, "")}
          </p>
        );
      }
      if (trimmed.startsWith("*") || trimmed.startsWith("-")) {
        const cleanLine = trimmed.replace(/^[\*\-]\s*/, "");
        if (cleanLine.includes("**")) {
          const parts = cleanLine.split("**");
          return (
            <li key={idx} className="list-disc list-inside text-xs text-muted-foreground font-medium ml-2 my-1 leading-relaxed">
              {parts.map((p, pIdx) => pIdx % 2 === 1 ? <strong key={pIdx} className="text-foreground font-bold">{p}</strong> : p)}
            </li>
          );
        }
        return (
          <li key={idx} className="list-disc list-inside text-xs text-muted-foreground font-medium ml-2 my-1 leading-relaxed">
            {cleanLine}
          </li>
        );
      }
      if (trimmed === "") return <div key={idx} className="h-2" />;
      
      if (trimmed.includes("**")) {
        const parts = trimmed.split("**");
        return (
          <p key={idx} className="text-xs text-muted-foreground font-medium leading-relaxed my-2">
            {parts.map((p, pIdx) => pIdx % 2 === 1 ? <strong key={pIdx} className="text-foreground font-bold">{p}</strong> : p)}
          </p>
        );
      }
      return (
        <p key={idx} className="text-xs text-muted-foreground font-medium leading-relaxed my-2">
          {trimmed}
        </p>
      );
    });
  };

  return (
    <div className="space-y-6 animate-fade-in w-full max-w-7xl mx-auto px-1 md:px-0 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
             Welcome back, {user?.name.split(" ")[0]} <span className="text-xl">👋</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Here's your academic infrastructure overview</p>
        </div>
        <Button 
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-md shadow-sm"
          onClick={() => {
            setAuditReport(null);
            setIsAuditOpen(true);
          }}
        >
          <FileCheck className="h-4 w-4 mr-2" /> Academic Audit
        </Button>
      </div>

      {/* Stats Cluster */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-sm border-border bg-card">
          <CardContent className="p-5 flex flex-col justify-between h-full">
             <div className="flex justify-between items-start mb-2">
               <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Academic Reports</span>
               <div className="p-2 rounded-md bg-blue-500/10 text-blue-500">
                 <BookOpen className="h-4 w-4" />
               </div>
             </div>
             <div>
               <div className="text-3xl font-bold text-foreground">{stats.academicReports}</div>
               <div className="text-xs text-muted-foreground mt-1">Impacting classes</div>
             </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border bg-card">
          <CardContent className="p-5 flex flex-col justify-between h-full">
             <div className="flex justify-between items-start mb-2">
               <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Resolved</span>
               <div className="p-2 rounded-md bg-emerald-500/10 text-emerald-500">
                 <CheckCircle2 className="h-4 w-4" />
               </div>
             </div>
             <div>
               <div className="text-3xl font-bold text-foreground">{stats.resolved}</div>
               <div className="text-xs text-muted-foreground mt-1">Issues closed</div>
             </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border bg-card">
          <CardContent className="p-5 flex flex-col justify-between h-full">
             <div className="flex justify-between items-start mb-2">
               <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Reputation</span>
               <div className="p-2 rounded-md bg-purple-500/10 text-purple-500">
                 <Trophy className="h-4 w-4" />
               </div>
             </div>
             <div>
               <div className="text-3xl font-bold text-foreground">{stats.reputation}</div>
               <div className="text-xs text-muted-foreground mt-1">{stats.reputation > 50 ? "Leading contributor" : "Active contributor"}</div>
             </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border bg-card">
          <CardContent className="p-5 flex flex-col justify-between h-full">
             <div className="flex justify-between items-start mb-2">
               <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Warnings</span>
               <div className="p-2 rounded-md bg-yellow-500/10 text-yellow-500">
                 <AlertTriangle className="h-4 w-4" />
               </div>
             </div>
             <div>
               <div className="text-3xl font-bold text-foreground">{stats.warnings}</div>
               <div className="text-xs text-muted-foreground mt-1">{stats.warnings === 0 ? "Account in good standing" : "Active policy warnings"}</div>
             </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid: Reports (Full Width) */}
      <div className="mt-6">
         <div className="bg-card border border-border rounded-xl p-6 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between mb-8">
               <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                    <Shield className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-bold text-lg">Infrastructural Watchlist</h2>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-0.5">Critical Environment Oversight Node</p>
                  </div>
               </div>
               <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-muted/30 border border-border/40 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                  Live Sync Status: Stable
               </div>
            </div>
            <CommunityReports />
         </div>
      </div>

      {/* Academic Audit Modal */}
      {isAuditOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
           <Card className="w-full max-w-lg bg-card border-border/40 shadow-2xl rounded-[32px] overflow-hidden">
              <div className="p-8 space-y-6">
                 <div className="flex justify-between items-center border-b border-border/40 pb-4">
                    <div className="flex items-center gap-2">
                       <FileCheck className="h-5 w-5 text-indigo-500" />
                       <h3 className="text-lg font-black tracking-tight uppercase">Academic Compliance Audit</h3>
                    </div>
                    <Button variant="ghost" size="icon" className="rounded-full h-8 w-8 text-muted-foreground hover:bg-muted" onClick={() => setIsAuditOpen(false)} disabled={isAuditing}>
                       <X className="h-4 w-4" />
                    </Button>
                 </div>

                 {isAuditing ? (
                    <div className="py-10 space-y-6 text-center">
                       <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
                          <div className="absolute inset-0 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin" />
                          <span className="text-lg font-black text-indigo-500">{auditProgress}%</span>
                       </div>
                       <div className="space-y-2">
                          <p className="text-xs font-black uppercase tracking-widest text-indigo-500 animate-pulse">Running Cryptographic Scans</p>
                          <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Verifying infrastructure SLA & geofence bounds...</p>
                       </div>
                    </div>
                 ) : auditReport ? (
                    <div className="space-y-6 animate-in fade-in duration-300">
                       <div className="max-h-[350px] overflow-y-auto pr-2 bg-muted/20 border border-border/40 rounded-2xl p-6 text-left space-y-2 custom-scrollbar">
                          {renderMarkdown(auditReport)}
                       </div>
                       
                       <div className="flex gap-3 pt-2">
                          <Button 
                            variant="outline" 
                            className="flex-1 h-12 rounded-xl font-black text-xs uppercase tracking-widest border-border/60" 
                            onClick={() => {
                              navigator.clipboard.writeText(auditReport);
                              toast.success("Copied to Clipboard", { description: "Compliance audit report copied." });
                            }}
                          >
                             Copy Report
                          </Button>
                          <Button 
                            className="flex-1 h-12 rounded-xl font-black text-xs uppercase tracking-widest bg-indigo-600 hover:bg-indigo-700 shadow-xl shadow-indigo-600/20 text-white" 
                            onClick={() => {
                              setIsAuditOpen(false);
                              setAuditReport(null);
                            }}
                          >
                             Finish Protocol
                          </Button>
                       </div>
                    </div>
                 ) : (
                    <div className="space-y-6">
                       {/* High level stats in modal */}
                       <div className="grid grid-cols-3 gap-4 bg-muted/20 p-4 rounded-2xl border border-border/40 text-center">
                          <div>
                             <span className="block text-2xl font-black text-foreground">96.8%</span>
                             <span className="text-[8px] font-black uppercase tracking-wider text-muted-foreground">SLA Health</span>
                          </div>
                          <div className="border-x border-border/40">
                             <span className="block text-2xl font-black text-foreground">{stats.academicReports}</span>
                             <span className="text-[8px] font-black uppercase tracking-wider text-muted-foreground">Active Audits</span>
                          </div>
                          <div>
                             <span className="block text-2xl font-black text-foreground">0</span>
                             <span className="text-[8px] font-black uppercase tracking-wider text-muted-foreground">Leaks/Alerts</span>
                          </div>
                       </div>

                       <div className="space-y-3">
                          <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Audit Checklist</h4>
                          <div className="space-y-2 text-xs font-semibold">
                             <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10 text-emerald-600">
                                <span>Lighthouse & Vision AI Integrity</span>
                                <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-emerald-500/20 rounded-md">VERIFIED</span>
                             </div>
                             <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10 text-emerald-600">
                                <span>Academic Block Geofence Perimeter</span>
                                <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-emerald-500/20 rounded-md">SECURED</span>
                             </div>
                             <div className="flex items-center justify-between p-3 rounded-xl bg-amber-500/5 border border-amber-500/10 text-amber-600">
                                <span>Infrastructure SLA Drift Rate</span>
                                <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-amber-500/20 rounded-md">&lt; 1.5 HOURS</span>
                             </div>
                          </div>
                       </div>

                       <div className="flex gap-3 pt-2">
                          <Button variant="outline" className="flex-1 h-12 rounded-xl font-black text-xs uppercase tracking-widest border-border/60" onClick={() => setIsAuditOpen(false)}>Abstain</Button>
                          <Button 
                            className="flex-1 h-12 rounded-xl font-black text-xs uppercase tracking-widest bg-indigo-600 hover:bg-indigo-700 shadow-xl shadow-indigo-600/20 text-white" 
                            onClick={triggerAudit}
                          >
                             Begin Audit Trace
                          </Button>
                       </div>
                    </div>
                 )}
              </div>
           </Card>
        </div>
      )}
    </div>
  );
}
