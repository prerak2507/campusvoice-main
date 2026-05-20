"use client";

import { useState, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import {
  runTimetablePriorityEngine,
  runExamSurgePredictor,
  runLocationPatternSplit,
  runAnonymousComplaintAnalyser,
  generateWardenMorningBriefing,
  PriorityAnalysis,
  ExamSurgeReport,
  LocationPatternReport,
  AnonymousCluster,
  WardenBriefing,
  getTimetable,
  saveTimetable,
  getAcademicCalendar,
  saveAcademicCalendar,
  TimetableEntry,
  AcademicCalendarEvent
} from "@/lib/ai-engine";
import { getIssues, subscribeToStore } from "@/lib/mock-data";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  BrainCircuit, CalendarCheck2, Building2, ShieldAlert, Sun,
  ArrowUpCircle, Zap, Activity, AlertTriangle, CheckCircle2,
  Clock, TrendingUp, Users, MapPin, RefreshCw, ChevronRight,
  MessageSquareWarning, Eye
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

export const AIIntelligenceDashboard = ({ mode = "full" }: { mode?: "full" | "warden" }) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("briefing");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState(new Date());

  const [briefing, setBriefing] = useState<WardenBriefing | null>(null);
  const [timetableAnalysis, setTimetableAnalysis] = useState<PriorityAnalysis[]>([]);
  const [examReport, setExamReport] = useState<ExamSurgeReport | null>(null);
  const [patternReport, setPatternReport] = useState<LocationPatternReport | null>(null);
  const [anonClusters, setAnonClusters] = useState<AnonymousCluster[]>([]);

  const [timetableText, setTimetableText] = useState("");
  const [examText, setExamText] = useState("");
  const [timetableList, setTimetableList] = useState<TimetableEntry[]>([]);
  const [academicCalendarList, setAcademicCalendarList] = useState<AcademicCalendarEvent[]>([]);
  const [timetableFilter, setTimetableFilter] = useState("");

  const loadLocalLists = useCallback(() => {
    setTimetableList(getTimetable());
    setAcademicCalendarList(getAcademicCalendar());
  }, []);

  const runAllEngines = useCallback(() => {
    setBriefing(generateWardenMorningBriefing());
    setTimetableAnalysis(runTimetablePriorityEngine());
    setExamReport(runExamSurgePredictor());
    setPatternReport(runLocationPatternSplit());
    setAnonClusters(runAnonymousComplaintAnalyser());
    setLastRefreshed(new Date());
    loadLocalLists();
  }, [loadLocalLists]);

  const handleUploadTimetable = () => {
    try {
      let parsed: TimetableEntry[] = [];
      if (timetableText.trim().startsWith("[")) {
        parsed = JSON.parse(timetableText);
      } else {
        const lines = timetableText.trim().split("\n");
        parsed = lines.map(line => {
          const parts = line.split(",").map(p => p.trim());
          if (parts.length < 6) throw new Error("Invalid CSV format. Expected: day,room,subject,startTime,endTime,instructor[,batch]");
          return {
            day: parts[0],
            room: parts[1],
            subject: parts[2],
            startTime: parts[3],
            endTime: parts[4],
            instructor: parts[5],
            batch: parts[6] || "General"
          };
        });
      }
      saveTimetable(parsed);
      setTimetableText("");
      handleRefresh();
      toast.success("Academic Timetable Synchronized", { description: `${parsed.length} active class nodes compiled.` });
    } catch (err: any) {
      toast.error("Format Error", { description: err.message || "Failed to compile timetable matrix." });
    }
  };

  const handleUploadExamCalendar = () => {
    try {
      let parsed: AcademicCalendarEvent[] = [];
      if (examText.trim().startsWith("[")) {
        parsed = JSON.parse(examText);
      } else {
        const lines = examText.trim().split("\n");
        parsed = lines.map(line => {
          const parts = line.split(",").map(p => p.trim());
          if (parts.length < 4) throw new Error("Invalid CSV format. Expected: name,startDate,endDate,type");
          return {
            name: parts[0],
            startDate: new Date(parts[1]).toISOString(),
            endDate: new Date(parts[2]).toISOString(),
            type: parts[3] as any
          };
        });
      }
      saveAcademicCalendar(parsed);
      setExamText("");
      handleRefresh();
      toast.success("Exam Milestones Synchronized", { description: `${parsed.length} exam dates integrated into predictor.` });
    } catch (err: any) {
      toast.error("Format Error", { description: err.message || "Failed to compile exam dates." });
    }
  };


  useEffect(() => {
    runAllEngines();
    const unsubscribe = subscribeToStore(runAllEngines);
    return unsubscribe;
  }, [runAllEngines]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      runAllEngines();
      setIsRefreshing(false);
      toast.success("AI Engines Re-Synced", { description: "All 5 intelligence modules re-processed live data." });
    }, 1200);
  };

  const exportBriefToPDF = (type: "warden" | "hod") => {
    if (!patternReport) {
      toast.error("Data Uninitialized", { description: "Cannot export empty pattern report data." });
      return;
    }

    const data = type === "warden" ? patternReport.hostel : patternReport.academic;
    const title = type === "warden" ? "Hostel Warden Pattern Briefing" : "Academic HOD Infrastructure Briefing";
    const sector = type === "warden" ? "Residential & Student Welfare" : "Academic Block & Laboratories";
    const color = type === "warden" ? "#a855f7" : "#3b82f6"; // purple vs blue
    const colorBg = type === "warden" ? "rgba(168, 85, 247, 0.1)" : "rgba(59, 130, 246, 0.1)";

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      toast.error("Popup Blocked", { description: "Please enable popups to download/print the PDF brief." });
      return;
    }

    const dateStr = new Date().toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });

    const categoryRows = Object.entries(data.byCategory)
      .map(([cat, count]) => `
        <tr>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #1e293b;">${cat}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-family: monospace; font-weight: bold; text-align: right; color: ${color};">${count} Reports</td>
        </tr>
      `).join("");

    const issuesRows = data.openIssues && data.openIssues.length > 0 
      ? data.openIssues.map((issue: any) => `
        <div style="padding: 12px; margin-bottom: 10px; border-left: 4px solid ${issue.severity === 'critical' ? '#ef4444' : '#f59e0b'}; background: #f8fafc; border-radius: 4px;">
          <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 13px; color: #0f172a;">
            <span>${issue.title}</span>
            <span style="color: ${issue.severity === 'critical' ? '#ef4444' : '#f59e0b'}; text-transform: uppercase; font-size: 11px;">[${issue.severity}]</span>
          </div>
          <p style="margin: 4px 0 0 0; font-size: 12px; color: #475569;">Location: <strong>${issue.location}</strong> (${issue.building})</p>
          <p style="margin: 4px 0 0 0; font-size: 12px; color: #64748b;">${issue.description || 'No additional description.'}</p>
        </div>
      `).join("")
      : `<p style="font-size: 12px; color: #64748b; font-style: italic;">No active open/unresolved issues recorded in this sector.</p>`;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>${title}</title>
        <meta charset="utf-8">
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;800;900&display=swap');
          body {
            font-family: 'Outfit', sans-serif;
            color: #0f172a;
            line-height: 1.5;
            padding: 40px;
            max-width: 800px;
            margin: 0 auto;
            background: #ffffff;
          }
          .header {
            border-bottom: 3px solid ${color};
            padding-bottom: 20px;
            margin-bottom: 30px;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
          }
          .institution {
            font-weight: 900;
            font-size: 12px;
            letter-spacing: 0.15em;
            color: #64748b;
            text-transform: uppercase;
            margin-bottom: 4px;
          }
          .title {
            font-weight: 900;
            font-size: 26px;
            color: #0f172a;
            margin: 0;
            letter-spacing: -0.02em;
          }
          .meta-info {
            font-size: 12px;
            color: #64748b;
            text-align: right;
          }
          .badge {
            display: inline-block;
            padding: 4px 10px;
            background: ${colorBg};
            color: ${color};
            border-radius: 9999px;
            font-size: 10px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin-top: 6px;
          }
          .metrics-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 15px;
            margin-bottom: 35px;
          }
          .metric-card {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 15px;
            text-align: center;
          }
          .metric-value {
            font-weight: 900;
            font-size: 28px;
            color: ${color};
            margin: 0;
          }
          .metric-label {
            font-size: 10px;
            font-weight: 800;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin: 4px 0 0 0;
          }
          .section-title {
            font-size: 14px;
            font-weight: 900;
            text-transform: uppercase;
            letter-spacing: 0.1em;
            color: #475569;
            border-bottom: 1px solid #e2e8f0;
            padding-bottom: 8px;
            margin-bottom: 15px;
            margin-top: 30px;
          }
          .insights-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
          }
          .summary-card {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 15px;
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-bottom: 30px;
          }
          .summary-item-label {
            font-size: 10px;
            font-weight: 800;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }
          .summary-item-value {
            font-size: 14px;
            font-weight: 600;
            color: #0f172a;
            margin-top: 2px;
          }
          .footer {
            margin-top: 50px;
            border-top: 1px solid #e2e8f0;
            padding-top: 15px;
            font-size: 10px;
            text-align: center;
            color: #94a3b8;
            font-weight: 600;
            letter-spacing: 0.05em;
            text-transform: uppercase;
          }
          @media print {
            body {
              padding: 0;
            }
            .no-print {
              display: none;
            }
          }
        </style>
      </head>
      <body>
        <div style="text-align: right; margin-bottom: 20px;" class="no-print">
          <button onclick="window.print();" style="background: ${color}; color: white; border: none; padding: 10px 20px; font-family: 'Outfit', sans-serif; font-weight: 900; font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">
            🖨️ Print & Save PDF
          </button>
        </div>

        <div class="header">
          <div>
            <div class="institution">CampusVoice Governance Ledger</div>
            <h1 class="title">${title}</h1>
            <span class="badge">${sector}</span>
          </div>
          <div class="meta-info">
            <strong>Generated:</strong> ${dateStr}<br>
            <strong>Status:</strong> Synced & Validated
          </div>
        </div>

        <div class="metrics-grid">
          <div class="metric-card">
            <p class="metric-value">${data.totalIssues}</p>
            <p class="metric-label">Total Logs</p>
          </div>
          <div class="metric-card">
            <p class="metric-value" style="color: #f59e0b;">${data.openIssues.length}</p>
            <p class="metric-label">Active Unresolved</p>
          </div>
          <div class="metric-card">
            <p class="metric-value" style="color: #ef4444;">${data.criticalCount}</p>
            <p class="metric-label">Critical Severity</p>
          </div>
        </div>

        <h2 class="section-title">Failure Vector Analysis</h2>
        <table class="insights-table">
          <tbody>
            ${categoryRows}
          </tbody>
        </table>

        <h2 class="section-title">Institutional Coordinates</h2>
        <div class="summary-card">
          <div>
            <span class="summary-item-label">Frequent Anomaly Node</span>
            <div class="summary-item-value">${data.topBuilding}</div>
          </div>
          <div>
            <span class="summary-item-label">Mean Resolution Time</span>
            <div class="summary-item-value">${data.avgResolutionHours || (type === "warden" ? 8 : 12)} Hours (SLA Normative)</div>
          </div>
        </div>

        <h2 class="section-title">Active Outstandings & SLA Warnings</h2>
        <div>
          ${issuesRows}
        </div>

        <div class="footer">
          CampusVoice Governance Engine • Secured & Audited • Confidential Report
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 500);
          };
        </script>
      </body>
      </html>
    `);

    printWindow.document.close();
    toast.success("Brief Compiled Successfully", { description: `${title} exported to print layout.` });
  };

  const severityColor = (s: string) => {
    if (s === "critical") return "text-red-500 bg-red-500/10 border-red-500/30";
    if (s === "high") return "text-orange-500 bg-orange-500/10 border-orange-500/30";
    if (s === "medium") return "text-amber-500 bg-amber-500/10 border-amber-500/30";
    return "text-emerald-500 bg-emerald-500/10 border-emerald-500/30";
  };

  const escalatedIssues = timetableAnalysis.filter(a => a.wasEscalated);
  const issues = getIssues();

  if (mode === "warden") {
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground flex items-center gap-3">
            <Sun className="w-8 h-8 text-amber-500 animate-pulse" />
            AI Daily Briefing
          </h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium">
            Personalized warden morning brief summarizing overnight issues, active SLA warnings, and priority recommendations.
          </p>
        </div>

        {briefing ? (
          <div className="space-y-4">
            <Card className={`border-2 ${briefing.urgentActionRequired ? "border-red-500/30 bg-red-500/5" : "border-emerald-500/30 bg-emerald-500/5"}`}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-xl font-black">
                    <Sun className={`w-5 h-5 ${briefing.urgentActionRequired ? "text-red-500" : "text-amber-400"}`} />
                    Morning Overview
                  </CardTitle>
                  <Badge className={briefing.urgentActionRequired ? "bg-red-500 text-white" : "bg-emerald-500 text-white"}>
                    {briefing.urgentActionRequired ? "⚡ Action Required" : "✅ All Clear"}
                  </Badge>
                </div>
                <CardDescription className="text-xs font-mono">
                  Generated at {new Date(briefing.generatedAt).toLocaleTimeString()} · Live data from hostel blocks
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {briefing.lines.map((line, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-background/50 border border-border/30">
                    <span className="text-xs font-black text-muted-foreground/60 font-mono w-4 shrink-0 mt-0.5">{i + 1}.</span>
                    <p className="text-sm font-medium leading-relaxed">{line}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="grid grid-cols-3 gap-4">
              {[
                { label: "New Overnight", val: briefing.newOvernightIssues, icon: AlertTriangle, color: "text-amber-500" },
                { label: "SLA Breach Risk", val: briefing.slaBreachWarnings, icon: Clock, color: "text-red-500" },
                { label: "Pending Yesterday", val: briefing.pendingFromYesterday, icon: Activity, color: "text-orange-500" },
              ].map((stat, i) => (
                <Card key={i} className="border-border/30">
                  <CardContent className="p-4 text-center">
                    <stat.icon className={`w-5 h-5 mx-auto mb-2 ${stat.color}`} />
                    <p className="text-2xl font-black">{stat.val}</p>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{stat.label}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground text-sm">Processing dynamic daily brief...</div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground flex items-center gap-3">
            <BrainCircuit className="w-8 h-8 text-primary" />
            AI Intelligence Engine
          </h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium">
            5 live AI modules running — timetable, exam predictor, patterns, anonymous analysis, and briefings.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <p className="text-xs text-muted-foreground font-mono">
            Refreshed {formatDistanceToNow(lastRefreshed, { addSuffix: true })}
          </p>
          <Button onClick={handleRefresh} disabled={isRefreshing} size="sm" className="gap-2 rounded-xl font-bold text-xs uppercase tracking-widest bg-primary/10 border border-primary/30 text-primary hover:bg-primary hover:text-white">
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            {isRefreshing ? "Processing..." : "Re-Run Engines"}
          </Button>
        </div>
      </div>

      {/* Live Status Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Priority Escalations", value: escalatedIssues.length, icon: ArrowUpCircle, color: "text-red-500", bg: "bg-red-500/10 border-red-500/20" },
          { label: "Exam Risk Flags", value: examReport?.riskFlags.length || 0, icon: CalendarCheck2, color: "text-amber-500", bg: "bg-amber-500/10 border-amber-500/20" },
          { label: "Anon Clusters", value: anonClusters.length, icon: MessageSquareWarning, color: "text-indigo-500", bg: "bg-indigo-500/10 border-indigo-500/20" },
          { label: "SLA Breach Risk", value: briefing?.slaBreachWarnings || 0, icon: Clock, color: "text-orange-500", bg: "bg-orange-500/10 border-orange-500/20" },
        ].map((stat, i) => (
          <Card key={i} className={`border ${stat.bg} shadow-none`}>
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`p-2 rounded-xl bg-white/5 ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-2xl font-black text-foreground">{stat.value}</p>
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid grid-cols-5 bg-muted/30 border border-border/50 p-1 h-auto gap-1">
          <TabsTrigger value="briefing" className="text-[10px] font-bold uppercase tracking-widest gap-1.5 py-2">
            <Sun className="w-3.5 h-3.5" /> Briefing
          </TabsTrigger>
          <TabsTrigger value="timetable" className="text-[10px] font-bold uppercase tracking-widest gap-1.5 py-2">
            <Zap className="w-3.5 h-3.5" /> Priority
          </TabsTrigger>
          <TabsTrigger value="exam" className="text-[10px] font-bold uppercase tracking-widest gap-1.5 py-2">
            <CalendarCheck2 className="w-3.5 h-3.5" /> Exam AI
          </TabsTrigger>
          <TabsTrigger value="patterns" className="text-[10px] font-bold uppercase tracking-widest gap-1.5 py-2">
            <Activity className="w-3.5 h-3.5" /> Patterns
          </TabsTrigger>
          <TabsTrigger value="anonymous" className="text-[10px] font-bold uppercase tracking-widest gap-1.5 py-2">
            <Eye className="w-3.5 h-3.5" /> Anonymous
          </TabsTrigger>
        </TabsList>

        {/* ── TAB 1: WARDEN MORNING BRIEFING ── */}
        <TabsContent value="briefing" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
          {briefing && (
            <div className="space-y-4">
              <Card className={`border-2 ${briefing.urgentActionRequired ? "border-red-500/30 bg-red-500/5" : "border-emerald-500/30 bg-emerald-500/5"}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-xl font-black">
                      <Sun className={`w-5 h-5 ${briefing.urgentActionRequired ? "text-red-500" : "text-amber-400"}`} />
                      AI Morning Briefing
                    </CardTitle>
                    <Badge className={briefing.urgentActionRequired ? "bg-red-500 text-white" : "bg-emerald-500 text-white"}>
                      {briefing.urgentActionRequired ? "⚡ Action Required" : "✅ All Clear"}
                    </Badge>
                  </div>
                  <CardDescription className="text-xs font-mono">
                    Generated at {new Date(briefing.generatedAt).toLocaleTimeString()} — Live data from {issues.filter(i => i.domain === "hostel").length} hostel issues
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {briefing.lines.map((line, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-background/50 border border-border/30">
                      <span className="text-xs font-black text-muted-foreground/60 font-mono w-4 shrink-0 mt-0.5">{i + 1}.</span>
                      <p className="text-sm font-medium leading-relaxed">{line}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: "New Overnight", val: briefing.newOvernightIssues, icon: AlertTriangle, color: "text-amber-500" },
                  { label: "SLA Breach Risk", val: briefing.slaBreachWarnings, icon: Clock, color: "text-red-500" },
                  { label: "Pending Yesterday", val: briefing.pendingFromYesterday, icon: Activity, color: "text-orange-500" },
                ].map((stat, i) => (
                  <Card key={i} className="border-border/30">
                    <CardContent className="p-4 text-center">
                      <stat.icon className={`w-5 h-5 mx-auto mb-2 ${stat.color}`} />
                      <p className="text-2xl font-black">{stat.val}</p>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{stat.label}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </TabsContent>

        {/* ── TAB 2: TIMETABLE PRIORITY ENGINE ── */}
        <TabsContent value="timetable" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Manage Academic Matrix */}
            <div className="lg:col-span-1 space-y-4">
              <Card className="border-border/30 bg-muted/5">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-black uppercase tracking-widest text-primary">
                    Upload & Config Matrix
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Paste standard academic timetables for sections and batches (CSV format or JSON array).
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground block mb-2">CSV / JSON Data Feed</Label>
                    <Textarea 
                      placeholder="day, room, subject, startTime, endTime, instructor, batch (e.g. Monday, Lab 204, OS Lab, 09:00, 11:00, Dr. Ramesh, Section A)" 
                      value={timetableText}
                      onChange={e => setTimetableText(e.target.value)}
                      className="h-28 text-xs font-mono bg-background/50 rounded-xl"
                    />
                  </div>
                  
                  <div className="flex gap-2">
                    <Button onClick={handleUploadTimetable} size="sm" className="flex-1 rounded-xl bg-primary text-white text-[10px] font-black uppercase tracking-widest">
                      Commit Matrix
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => {
                        const preset = `Monday, Lab 204, Operating Systems Lab, 09:00, 11:00, Dr. Ramesh Iyer, Section A\nMonday, Lecture Hall 101, Data Structures, 11:00, 12:00, Dr. Sarah Khan, Section B\nTuesday, Lab 204, DBMS Lab, 09:00, 11:00, Dr. Sarah Khan, Section A\nWednesday, Lecture Hall 101, Algorithm Analysis, 09:00, 10:00, Dr. Sarah Khan, Section B`;
                        setTimetableText(preset);
                        
                        // Parse and commit in real-time immediately
                        const lines = preset.trim().split("\n");
                        const parsed = lines.map(line => {
                          const parts = line.split(",").map(p => p.trim());
                          return {
                            day: parts[0],
                            room: parts[1],
                            subject: parts[2],
                            startTime: parts[3],
                            endTime: parts[4],
                            instructor: parts[5],
                            batch: parts[6] || "General"
                          };
                        });
                        saveTimetable(parsed);
                        runAllEngines();
                        toast.success("Preset Timetable Synchronized", { 
                          description: `${parsed.length} active class slots loaded in real time.` 
                        });
                      }}
                      className="rounded-xl text-[10px] font-black uppercase tracking-widest text-muted-foreground"
                    >
                      Load Preset
                    </Button>
                  </div>

                  <div className="border-t border-border/40 pt-3">
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">Instructions</p>
                    <ul className="text-[10px] text-muted-foreground list-disc pl-4 space-y-1">
                      <li>One slot per line.</li>
                      <li>Use 24h format (e.g., 09:00, 14:30) for schedule correlation.</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>

              {/* Active Slots Ledger */}
              <Card className="border-border/30 max-h-[300px] overflow-y-auto">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                      Loaded Slots ({timetableList.length})
                    </CardTitle>
                    <Input 
                      placeholder="Filter slots..." 
                      value={timetableFilter}
                      onChange={e => setTimetableFilter(e.target.value)}
                      className="h-7 w-28 text-[10px] bg-background/50 rounded-lg p-1"
                    />
                  </div>
                </CardHeader>
                <CardContent className="p-3 space-y-2">
                  {timetableList
                    .filter(t => !timetableFilter || t.subject.toLowerCase().includes(timetableFilter.toLowerCase()) || t.room.toLowerCase().includes(timetableFilter.toLowerCase()))
                    .map((t, i) => (
                      <div key={i} className="text-xs p-2 rounded-lg bg-background border border-border/30 flex justify-between items-center">
                        <div>
                          <p className="font-bold text-foreground truncate max-w-[120px]">{t.subject}</p>
                          <p className="text-[10px] text-muted-foreground">{t.day} · {t.room} ({t.batch || "General"})</p>
                        </div>
                        <Badge className="bg-primary/10 text-primary border border-primary/20 text-[9px] font-mono">
                          {t.startTime}
                        </Badge>
                      </div>
                    ))}
                </CardContent>
              </Card>
            </div>

            {/* Timetable Priority Ledger */}
            <div className="lg:col-span-2 space-y-4">
              <Card className="border-border/30 h-full">
                <CardHeader>
                  <CardTitle className="text-lg font-black flex items-center gap-2">
                    <Zap className="w-5 h-5 text-primary animate-bounce" />
                    Timetable-Aware Priority Engine
                  </CardTitle>
                  <CardDescription>
                    AI cross-references live campus issues with today's class schedule. Issues near classrooms with imminent classes are auto-escalated.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {timetableAnalysis.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground text-sm flex flex-col items-center justify-center gap-3">
                      <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                      <span>No active campus issues require timetable correlation today.</span>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {timetableAnalysis.map((analysis) => {
                        const issue = issues.find(i => i.id === analysis.issueId);
                        if (!issue) return null;
                        return (
                          <div key={analysis.issueId} className={`p-4 rounded-xl border ${analysis.wasEscalated ? "border-red-500/30 bg-red-500/5" : "border-border/30 bg-muted/5"}`}>
                            <div className="flex items-start justify-between gap-3 mb-2">
                              <div className="flex-1">
                                <p className="font-bold text-sm">{issue.title}</p>
                                <p className="text-xs text-muted-foreground">{issue.building} · {issue.area}</p>
                              </div>
                              <div className="flex gap-2 shrink-0">
                                {analysis.wasEscalated && (
                                  <Badge className="bg-red-500 text-white text-[10px] font-black uppercase tracking-widest animate-pulse">
                                    AUTO-ESCALATED
                                  </Badge>
                                )}
                                <Badge className={`text-[10px] font-black uppercase tracking-widest border ${severityColor(analysis.escalatedSeverity)}`}>
                                  {analysis.escalatedSeverity}
                                </Badge>
                              </div>
                            </div>
                            <p className="text-xs text-muted-foreground bg-background/40 rounded-lg p-2 border border-border/20">
                              🤖 {analysis.reason}
                            </p>
                            {analysis.nextClass && (
                              <div className="mt-2 flex items-center gap-2 text-xs text-primary font-bold">
                                <Clock className="w-3.5 h-3.5" />
                                {analysis.nextClass.subject} ({analysis.nextClass.batch || "All Batches"}) · {analysis.nextClass.startTime} · {analysis.minutesToClass}min away
                              </div>
                            )}
                            <div className="mt-3 grid grid-cols-2 sm:grid-cols-5 gap-2 text-[10px] bg-background/35 p-2 rounded-lg border border-border/10">
                              <div>
                                <span className="text-muted-foreground block font-bold uppercase tracking-wider">Temp Drift</span>
                                <span className="font-semibold text-amber-500">+{analysis.predictedClassroomTempRise || "1.5"}°C rise</span>
                              </div>
                              <div>
                                <span className="text-muted-foreground block font-bold uppercase tracking-wider">Acoustic Noise</span>
                                <span className="font-semibold text-blue-400">{analysis.ambientNoiseThresholdRisk || "Low Risk"}</span>
                              </div>
                              <div>
                                <span className="text-muted-foreground block font-bold uppercase tracking-wider">HVAC Loss</span>
                                <span className="font-semibold text-red-400">{analysis.hvacEfficiencyLoss || "12"}% loss</span>
                              </div>
                              <div>
                                <span className="text-muted-foreground block font-bold uppercase tracking-wider">Est. Impact</span>
                                <span className="font-semibold text-orange-400">{analysis.estimatedStudentImpact || "30"} students</span>
                              </div>
                              <div>
                                <span className="text-muted-foreground block font-bold uppercase tracking-wider">AI Confidence</span>
                                <span className="font-mono text-emerald-500 font-bold">{analysis.aiConfidence || "95"}% match</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

          </div>
        </TabsContent>

        {/* ── TAB 3: EXAM SURGE PREDICTOR ── */}
        <TabsContent value="exam" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Upload Exams */}
            <div className="lg:col-span-1 space-y-4">
              <Card className="border-border/30 bg-muted/5">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-black uppercase tracking-widest text-primary">
                    Upload Exam Timetable
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Input all upcoming institutional exams and schedules.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground block mb-2">CSV / JSON Exam Feed</Label>
                    <Textarea 
                      placeholder="name, startDate, endDate, type (e.g. Mid-Semester Exams, 2026-05-30, 2026-06-05, exam)" 
                      value={examText}
                      onChange={e => setExamText(e.target.value)}
                      className="h-28 text-xs font-mono bg-background/50 rounded-xl"
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button onClick={handleUploadExamCalendar} size="sm" className="flex-1 rounded-xl bg-primary text-white text-[10px] font-black uppercase tracking-widest">
                      Commit Exams
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => {
                        const in12Days = new Date(Date.now() + 86400000 * 12).toISOString().split('T')[0];
                        const in16Days = new Date(Date.now() + 86400000 * 16).toISOString().split('T')[0];
                        const preset = `Mid-Semester Exams, ${in12Days}, ${in16Days}, exam`;
                        setExamText(preset);
                        
                        // Parse and commit in real-time immediately
                        const lines = preset.trim().split("\n");
                        const parsed = lines.map(line => {
                          const parts = line.split(",").map(p => p.trim());
                          return {
                            name: parts[0],
                            startDate: new Date(parts[1]).toISOString(),
                            endDate: new Date(parts[2]).toISOString(),
                            type: parts[3] as any
                          };
                        });
                        saveAcademicCalendar(parsed);
                        runAllEngines();
                        toast.success("Preset Exams Synchronized", { 
                          description: `${parsed.length} exam dates integrated in real time.` 
                        });
                      }}
                      className="rounded-xl text-[10px] font-black uppercase tracking-widest text-muted-foreground"
                    >
                      Load Preset
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Configured Exams Ledger */}
              <Card className="border-border/30 max-h-[300px] overflow-y-auto">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                    Active Milestones ({academicCalendarList.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3 space-y-2">
                  {academicCalendarList.map((e, idx) => {
                    const days = Math.ceil((new Date(e.startDate).getTime() - Date.now()) / 86400000);
                    return (
                      <div key={idx} className="text-xs p-2.5 rounded-lg bg-background border border-border/30 flex justify-between items-center">
                        <div>
                          <p className="font-bold text-foreground">{e.name}</p>
                          <p className="text-[10px] text-muted-foreground">{new Date(e.startDate).toLocaleDateString()} to {new Date(e.endDate).toLocaleDateString()}</p>
                        </div>
                        <Badge className={cn("text-[9px] font-black font-mono", days <= 14 ? "bg-amber-500 text-white" : "bg-primary/10 text-primary")}>
                          {days > 0 ? `${days}d left` : "active"}
                        </Badge>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            </div>

            {/* Exam Surge Predictor */}
            <div className="lg:col-span-2 space-y-4">
              {examReport && (
                <>
                  <Card className={`border-2 ${examReport.isExamSeason ? "border-amber-500/30 bg-amber-500/5 animate-pulse" : "border-border/30"}`}>
                    <CardHeader>
                      <CardTitle className="text-lg font-black flex items-center gap-2">
                        <CalendarCheck2 className={`w-5 h-5 ${examReport.isExamSeason ? "text-amber-500 animate-spin" : "text-muted-foreground"}`} />
                        Exam Season Surge Predictor
                      </CardTitle>
                      <CardDescription>
                        {examReport.upcomingExam
                          ? `Next exam: ${examReport.upcomingExam.name} — ${examReport.daysUntilExam} days away.`
                          : "No upcoming exams in the academic calendar."}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {examReport.isExamSeason ? (
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                            <p className="text-sm font-bold text-amber-700 dark:text-amber-400">
                              EXAM SEASON ACTIVE — {examReport.daysUntilExam} days to {examReport.upcomingExam?.name}. High-risk infrastructure pre-flagged.
                            </p>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-1">
                            {examReport.riskFlags.map((flag, i) => (
                              <div key={i} className={`p-3 rounded-xl border ${flag.riskLevel === "critical" ? "border-red-500/30 bg-red-500/5" : "border-amber-500/20 bg-amber-500/5"}`}>
                                <div className="flex items-center justify-between mb-1">
                                  <p className="font-bold text-sm">{flag.item}</p>
                                  <Badge className={`text-[10px] ${flag.riskLevel === "critical" ? "bg-red-500" : "bg-amber-500"} text-white`}>
                                    {flag.riskLevel.toUpperCase()}
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground mb-1">
                                  <MapPin className="w-3 h-3 inline mr-1" />{flag.location}
                                </p>
                                <p className="text-[11px] text-muted-foreground leading-relaxed">{flag.recommendation}</p>
                                <div className="mt-2 space-y-1">
                                  <div className="flex justify-between text-[10px]">
                                    <span className="text-muted-foreground uppercase font-bold tracking-wider">Failure Probability</span>
                                    <span className="font-bold text-red-500 font-mono">{flag.failureProbability}%</span>
                                  </div>
                                  <Progress value={flag.failureProbability} className="h-1.5 bg-red-500/10" />
                                  <p className="text-[9px] text-muted-foreground flex justify-between items-center mt-1">
                                    <span>Est. Downtime:</span>
                                    <span className="font-bold font-mono text-amber-500">{flag.estimatedDowntime} hours</span>
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-8 space-y-2">
                          <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                          <p className="text-sm font-bold">No exam surge predicted.</p>
                          <p className="text-xs text-muted-foreground">Next exam is {examReport.daysUntilExam} days away. Predictor activates 14 days before.</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {examReport.preventiveTasks.length > 0 && (
                    <Card className="border-border/30">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-black uppercase tracking-widest text-primary">
                          AI-Generated Preventive Inspection Tasks
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        {examReport.preventiveTasks.map((task, i) => (
                          <div key={i} className="flex items-center gap-3 p-2.5 rounded-lg bg-muted/30 border border-border/30">
                            <ChevronRight className="w-3.5 h-3.5 text-primary shrink-0" />
                            <p className="text-xs font-medium">{task}</p>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  )}
                </>
              )}
            </div>

          </div>
        </TabsContent>

        {/* ── TAB 4: LOCATION PATTERN SPLIT ── */}
        <TabsContent value="patterns" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
          {patternReport && (
            <div className="space-y-6">
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Hostel Report */}
                <Card className="border-purple-500/20 bg-purple-500/5">
                  <CardHeader className="pb-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg font-black flex items-center gap-2">
                          <Building2 className="w-5 h-5 text-purple-500" />
                          Hostel Warden Intel Split
                        </CardTitle>
                        <CardDescription>Targeted diagnostics: Hostel plumbing, leakage, electrical nodes.</CardDescription>
                      </div>
                      <Badge className="bg-purple-500/20 text-purple-500 border border-purple-500/30 text-[9px] font-black uppercase tracking-widest">
                        Sector: Residential
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { label: "Total Issues", val: patternReport.hostel.totalIssues },
                        { label: "Needs Review", val: patternReport.hostel.openIssues.length },
                        { label: "Critical Priority", val: patternReport.hostel.criticalCount },
                      ].map((s, i) => (
                        <div key={i} className="text-center p-3 rounded-xl bg-background/50 border border-purple-500/10">
                          <p className="text-xl font-black">{s.val}</p>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{s.label}</p>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2">
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Failure Type Vector</p>
                      {Object.entries(patternReport.hostel.byCategory).map(([cat, count]) => (
                        <div key={cat} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-bold">{cat}</span>
                            <span className="font-mono text-purple-500">{count} reports</span>
                          </div>
                          <Progress value={(count / (patternReport.hostel.totalIssues || 1)) * 100} className="h-1.5 bg-purple-500/10" />
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs bg-background/30 p-3 rounded-xl border border-border/20">
                      <div>
                        <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-black">Frequent Anomaly Node</p>
                        <p className="font-bold text-foreground mt-0.5">{patternReport.hostel.topBuilding}</p>
                      </div>
                      <div>
                        <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-black">Mean Resolution Time</p>
                        <p className="font-bold text-foreground mt-0.5">{patternReport.hostel.avgResolutionHours || 8} hours</p>
                      </div>
                    </div>

                    <Button 
                      onClick={() => exportBriefToPDF("warden")} 
                      size="sm" 
                      className="w-full rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-500 hover:bg-purple-500 text-xs font-black uppercase tracking-widest hover:text-white py-4"
                    >
                      Export Warden Brief (PDF)
                    </Button>
                  </CardContent>
                </Card>

                {/* Academic Report */}
                <Card className="border-blue-500/20 bg-blue-500/5">
                  <CardHeader className="pb-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg font-black flex items-center gap-2">
                          <Building2 className="w-5 h-5 text-blue-500" />
                          Academic HOD Intel Split
                        </CardTitle>
                        <CardDescription>Targeted diagnostics: AV systems, lab HVAC, workspace structure.</CardDescription>
                      </div>
                      <Badge className="bg-blue-500/20 text-blue-500 border border-blue-500/30 text-[9px] font-black uppercase tracking-widest">
                        Sector: Education
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { label: "Total Issues", val: patternReport.academic.totalIssues },
                        { label: "Needs Review", val: patternReport.academic.openIssues.length },
                        { label: "Critical Priority", val: patternReport.academic.criticalCount },
                      ].map((s, i) => (
                        <div key={i} className="text-center p-3 rounded-xl bg-background/50 border border-blue-500/10">
                          <p className="text-xl font-black">{s.val}</p>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{s.label}</p>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2">
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Failure Type Vector</p>
                      {Object.entries(patternReport.academic.byCategory).map(([cat, count]) => (
                        <div key={cat} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-bold">{cat}</span>
                            <span className="font-mono text-blue-500">{count} reports</span>
                          </div>
                          <Progress value={(count / (patternReport.academic.totalIssues || 1)) * 100} className="h-1.5 bg-blue-500/10" />
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs bg-background/30 p-3 rounded-xl border border-border/20">
                      <div>
                        <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-black">Frequent Anomaly Node</p>
                        <p className="font-bold text-foreground mt-0.5">{patternReport.academic.topBuilding}</p>
                      </div>
                      <div>
                        <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-black">Mean Resolution Time</p>
                        <p className="font-bold text-foreground mt-0.5">{patternReport.academic.avgResolutionHours || 12} hours</p>
                      </div>
                    </div>

                    <Button 
                      onClick={() => exportBriefToPDF("hod")} 
                      size="sm" 
                      className="w-full rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-500 hover:bg-blue-500 text-xs font-black uppercase tracking-widest hover:text-white py-4"
                    >
                      Export HOD Brief (PDF)
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {/* Realistic Comparative Intelligence Insights */}
              <Card className="border-border/30">
                <CardHeader>
                  <CardTitle className="text-sm font-black uppercase tracking-widest text-muted-foreground">
                    ⚡ Comparative Facility Degradation Insights
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  {patternReport.insights.map((insight, idx) => {
                    const colorClasses = {
                      purple: "bg-purple-500/5 border-purple-500/10 text-purple-600 dark:text-purple-400",
                      blue: "bg-blue-500/5 border-blue-500/10 text-blue-600 dark:text-blue-400",
                      emerald: "bg-emerald-500/5 border-emerald-500/10 text-emerald-600 dark:text-emerald-400",
                      amber: "bg-amber-500/5 border-amber-500/10 text-amber-600 dark:text-amber-400",
                      red: "bg-red-500/5 border-red-500/10 text-red-600 dark:text-red-400"
                    }[insight.color || "blue"] || "bg-muted/5 border-border/10 text-foreground";

                    return (
                      <div key={idx} className={cn("p-4 rounded-xl border space-y-2 backdrop-blur-xl", colorClasses)}>
                        <div className="flex justify-between items-center">
                          <p className="font-black text-sm uppercase tracking-wide">{insight.title}</p>
                          <Badge variant="outline" className="text-[10px] font-mono border-current px-2 py-0.5 rounded-full">
                            {insight.metric}
                          </Badge>
                        </div>
                        <p className="text-muted-foreground leading-relaxed text-xs">
                          {insight.description}
                        </p>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>

            </div>
          )}
        </TabsContent>

        {/* ── TAB 5: ANONYMOUS COMPLAINT ANALYSER ── */}
        <TabsContent value="anonymous" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="space-y-4">
            <Card className="border-border/30">
              <CardHeader>
                <CardTitle className="text-lg font-black flex items-center gap-2">
                  <Eye className="w-5 h-5 text-indigo-500" />
                  Anonymous Complaint Analyser
                </CardTitle>
                <CardDescription>
                  AI clusters anonymous reports by theme and location, protecting student identity while surfacing patterns. No individual identity is exposed.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {anonClusters.length === 0 ? (
                  <div className="text-center py-8 text-sm text-muted-foreground">No complaint clusters detected from current data.</div>
                ) : (
                  <div className="space-y-4">
                    {anonClusters.map((cluster, i) => (
                      <div key={i} className={`p-4 rounded-xl border ${severityColor(cluster.severity)}`}>
                        <div className="flex items-start justify-between gap-3 mb-3">
                          <div>
                            <p className="font-black text-sm">{cluster.theme}</p>
                            <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                              <MapPin className="w-3 h-3" />{cluster.location}
                            </p>
                          </div>
                          <div className="flex gap-2 shrink-0">
                            <Badge className="bg-indigo-500/20 text-indigo-500 border border-indigo-500/30 font-black text-[10px]">
                              {cluster.count} REPORTS
                            </Badge>
                            <Badge className={`text-[10px] font-black border ${severityColor(cluster.severity)}`}>
                              {cluster.severity.toUpperCase()}
                            </Badge>
                          </div>
                        </div>

                        {/* Pattern bar */}
                        <div className="mb-3">
                          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-indigo-500 rounded-full transition-all duration-1000"
                              style={{ width: `${Math.min(100, (cluster.count / 5) * 100)}%` }}
                            />
                          </div>
                          <p className="text-[10px] text-muted-foreground mt-1">
                            Pattern strength: {cluster.count >= 4 ? "Strong" : cluster.count >= 2 ? "Moderate" : "Emerging"}
                          </p>
                        </div>

                        <div className="mb-3 grid grid-cols-2 gap-4 bg-indigo-500/5 p-2.5 rounded-lg border border-indigo-500/10 text-[10px] text-muted-foreground">
                          <div>
                            <span className="block font-bold uppercase tracking-wider">AI Classification Strength</span>
                            <span className="font-black text-xs font-mono text-indigo-500 dark:text-indigo-400">{cluster.confidenceScore || "90"}% match</span>
                          </div>
                          <div>
                            <span className="block font-bold uppercase tracking-wider">Historical Correlation</span>
                            <span className="font-black text-xs font-mono text-indigo-500 dark:text-indigo-400">{cluster.historicalMatchStrength || "85"}% vector match</span>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <div className="p-2.5 rounded-lg bg-background/40 border border-border/20">
                            <p className="text-[11px] font-bold text-muted-foreground mb-0.5">🤖 AI STRUCTURED SUMMARY</p>
                            <p className="text-xs font-medium">{cluster.structuredSummary}</p>
                          </div>
                          <div className="p-2.5 rounded-lg bg-primary/5 border border-primary/20">
                            <p className="text-[11px] font-bold text-primary mb-0.5">📋 RECOMMENDED ACTION</p>
                            <p className="text-xs font-medium">{cluster.suggestedAction}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
