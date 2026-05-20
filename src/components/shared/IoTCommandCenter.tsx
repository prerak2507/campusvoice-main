"use client";

import React, { useState, useEffect } from "react";
import { useTelemetry, TelemetryReading } from "@/contexts/TelemetryContext";
import { getIssues, resolveIssue, subscribeToStore, getAuditLogs, AuditLog } from "@/lib/mock-data";
import { 
  Thermometer, Users, Droplets, Cpu, Activity, AlertTriangle, 
  CheckCircle2, RefreshCw, AlertCircle, Wrench, ShieldAlert, 
  ArrowUpRight, Clock, Server, Zap, Database, Play
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export function IoTCommandCenter() {
  const {
    lab_temperature,
    library_occupancy,
    water_tank_level,
    processing_latency,
    history,
    triggerSpike,
    triggerWaterDrain,
    triggerWifiCongestion,
    resetSim,
    setLabTemp,
    setLibOccupancy,
    setWaterLevel,
    markResolutionTemp,
    markResolutionWifi,
    markResolutionWater
  } = useTelemetry();

  const [tick, setTick] = useState(0);
  const [activeTab, setActiveTab] = useState<"telemetry" | "logs">("telemetry");

  // Subscribe to central mock-data store to react to ticket updates/resolutions in real-time
  useEffect(() => {
    return subscribeToStore(() => setTick(t => t + 1));
  }, []);

  // Fetch all issues and filter for IoT-generated ones
  const allIssues = getIssues();
  const iotIssues = allIssues.filter(i => 
    i.reporterName === "AMD Kria™ K26 Edge Node" || 
    (i.title && typeof i.title === "string" && i.title.includes("System-Generated (IoT)")) || 
    (i.title && typeof i.title === "string" && i.title.includes("[System-Generated (IoT)]"))
  );

  // Resolved issues for each category, sorted by resolution timestamp descending
  const resolvedTemp = iotIssues
    .filter(i => i.status === "resolved" && (i.category === "Electrical" || i.area === "Lab 204" || (i.title && i.title.toLowerCase().includes("ac"))))
    .sort((a, b) => new Date(b.resolvedAt || b.updatedAt).getTime() - new Date(a.resolvedAt || a.updatedAt).getTime());
  
  const resolvedWifi = iotIssues
    .filter(i => i.status === "resolved" && (i.area === "Central Library" || (i.title && i.title.toLowerCase().includes("wi-fi"))))
    .sort((a, b) => new Date(b.resolvedAt || b.updatedAt).getTime() - new Date(a.resolvedAt || a.updatedAt).getTime());
    
  const resolvedWater = iotIssues
    .filter(i => i.status === "resolved" && (i.area === "Main Overhead Tank" || (i.title && i.title.toLowerCase().includes("tank"))))
    .sort((a, b) => new Date(b.resolvedAt || b.updatedAt).getTime() - new Date(a.resolvedAt || a.updatedAt).getTime());

  const latestResolvedTemp = resolvedTemp[0];
  const latestResolvedWifi = resolvedWifi[0];
  const latestResolvedWater = resolvedWater[0];

  // Fetch audit logs related to predictive healing
  const allAudits = getAuditLogs();
  const iotAudits = allAudits
    .filter(a => 
      a.action === "predictive_healing" || 
      (a.targetId && typeof a.targetId === "string" && a.targetId.includes("iss-")) || 
      (a.details && typeof a.details === "string" && a.details.includes("IoT"))
    )
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 8);

  const handleResolveTicket = (id: string) => {
    const issue = allIssues.find(i => i.id === id);
    resolveIssue(
      id, 
      "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800", // Resolution image
      "00000000-0000-0000-0000-000000000004", // Sunil Kumar
      "Sunil Kumar"
    );

    let descriptionText = "Preventative servicing logged. Telemetry sensor returned to nominal baseline.";

    if (issue) {
      const titleLower = (issue.title || "").toLowerCase();
      if (issue.category === "Electrical" || titleLower.includes("ac") || titleLower.includes("overheating") || titleLower.includes("thermal") || issue.area === "Lab 204" || issue.area.includes("Lab") || issue.area.includes("Room")) {
        setLabTemp(22.8 + Math.random() * 1.5);
        markResolutionTemp(); // Plot manual resolution milestone on the sparkline instantly!
        descriptionText = "AC heat sensor calibrated. Lab temperature returned to nominal baseline.";
      } else if (issue.category === "Infrastructure" && (issue.subcategory === "Wi-Fi Support" || titleLower.includes("wi-fi") || titleLower.includes("congestion") || issue.area === "Central Library" || issue.area.includes("Library") || issue.area.includes("Auditorium"))) {
        setLibOccupancy(70 + Math.floor(Math.random() * 20));
        markResolutionWifi(); // Plot manual resolution milestone on the sparkline instantly!
        descriptionText = "Library access points load-balanced. Spatial occupancy traffic stabilized.";
      } else if (issue.category === "Infrastructure" && (issue.subcategory === "Water Supply" || titleLower.includes("tank") || titleLower.includes("water") || titleLower.includes("deficit") || issue.area === "Main Overhead Tank" || issue.area.includes("Tank") || issue.area.includes("Reservoir"))) {
        setWaterLevel(72.0 + Math.random() * 8.0);
        markResolutionWater(); // Plot manual resolution milestone on the sparkline instantly!
        descriptionText = "Overhead reservoir intake valve override success. Tank levels replenished.";
      }
    }

    toast.success("Predictive Ticket Resolved", {
      description: descriptionText,
      duration: 4000,
    });
  };

  // Threshold categorization helper for Temperature
  const getTempStatus = (temp: number) => {
    if (temp < 26.0) return { label: "Nominal", color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20", dot: "bg-emerald-500 shadow-emerald-500/50" };
    if (temp < 28.0) return { label: "Warning", color: "text-amber-500 bg-amber-500/10 border-amber-500/20", dot: "bg-amber-500 shadow-amber-500/50" };
    return { label: "Critical", color: "text-rose-500 bg-rose-500/10 border-rose-500/20", dot: "bg-rose-500 shadow-rose-500/50 animate-ping" };
  };

  // Threshold categorization helper for Occupancy
  const getOccupancyStatus = (occ: number) => {
    if (occ < 120) return { label: "Optimal", color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20", dot: "bg-emerald-500 shadow-emerald-500/50" };
    if (occ < 170) return { label: "Crowded", color: "text-amber-500 bg-amber-500/10 border-amber-500/20", dot: "bg-amber-500 shadow-amber-500/50" };
    return { label: "Congested", color: "text-rose-500 bg-rose-500/10 border-rose-500/20", dot: "bg-rose-500 shadow-rose-500/50 animate-ping" };
  };

  // Threshold categorization for Water
  const getWaterStatus = (level: number) => {
    if (level > 60.0) return { label: "Adequate", color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20", dot: "bg-emerald-500 shadow-emerald-500/50" };
    if (level > 45.0) return { label: "Low Level", color: "text-amber-500 bg-amber-500/10 border-amber-500/20", dot: "bg-amber-500 shadow-amber-500/50" };
    return { label: "Depleted", color: "text-rose-500 bg-rose-500/10 border-rose-500/20", dot: "bg-rose-500 shadow-rose-500/50 animate-ping" };
  };

  // Custom SVGA Sparkline Generator
  const generateSparkline = (
    data: number[], 
    colorClass: string, 
    fillGradientId: string, 
    resolutions?: boolean[], 
    resolvedIssues?: (any | null)[]
  ) => {
    if (data.length < 2) return null;
    const width = 380;
    const height = 90;
    const padding = 6;
    
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;

    const points = data.map((val, idx) => {
      const x = (idx / (data.length - 1)) * (width - padding * 2) + padding;
      const y = height - ((val - min) / range) * (height - padding * 2) - padding;
      return { 
        x, 
        y, 
        isRes: resolutions ? resolutions[idx] : false,
        resolvedIssue: resolvedIssues ? resolvedIssues[idx] : null
      };
    });

    const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
    
    const fillPath = `
      ${linePath} 
      L ${points[points.length - 1].x.toFixed(1)} ${height} 
      L ${points[0].x.toFixed(1)} ${height} 
      Z
    `;

    const themeColor = colorClass.includes("rose-500") ? "#f43f5e" 
                     : colorClass.includes("blue-500") ? "#3b82f6" 
                     : colorClass.includes("emerald-500") ? "#10b981" 
                     : "#3b82f6";

    return (
      <svg className="w-full h-24 overflow-visible" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id={fillGradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={themeColor} stopOpacity={0.25} />
            <stop offset="100%" stopColor={themeColor} stopOpacity={0.0} />
          </linearGradient>
        </defs>
        <path d={fillPath} fill={`url(#${fillGradientId})`} />
        <path d={linePath} fill="none" stroke={themeColor} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        
        {/* Plot Resolution Milestones Directly on the Sparkline Path */}
        {points.map((p, idx) => {
          if (!p.isRes) return null;
          return (
            <g key={idx} className="group/milestone relative cursor-pointer">
              <circle cx={p.x} cy={p.y} r="5" fill="#10b981" stroke="#ffffff" strokeWidth="1.5" />
              <circle cx={p.x} cy={p.y} r="11" fill="#10b981" className="opacity-35 animate-ping" />
              
              {/* Visual "FIXED" pill indicator above the graph node point */}
              <g className="transform -translate-y-1">
                <rect x={p.x - 18} y={p.y - 18} width="36" height="11" rx="3" fill="#10b981" className="filter drop-shadow-sm" />
                <text x={p.x} y={p.y - 10} textAnchor="middle" fill="#ffffff" fontSize="7" fontWeight="900" letterSpacing="0.1">FIXED</text>
              </g>

              {/* High-fidelity hover tooltip */}
              <g className="opacity-0 group-hover/milestone:opacity-100 transition-opacity duration-200 pointer-events-none z-50">
                {/* Background card */}
                <rect 
                  x={Math.max(4, Math.min(width - 184, p.x - 90))} 
                  y={Math.max(4, p.y - 75)} 
                  width="180" 
                  height="52" 
                  rx="6" 
                  fill="#0f172a" 
                  stroke="#10b981" 
                  strokeWidth="1" 
                  className="shadow-xl" 
                />
                {/* Tooltip content text */}
                <text x={Math.max(4, Math.min(width - 184, p.x - 90)) + 8} y={Math.max(4, p.y - 75) + 14} fill="#10b981" fontSize="8.5" fontWeight="bold">
                  RESOLVED CASE #{p.resolvedIssue?.caseId || "N/A"}
                </text>
                <text x={Math.max(4, Math.min(width - 184, p.x - 90)) + 8} y={Math.max(4, p.y - 75) + 26} fill="#f1f5f9" fontSize="7.5" fontWeight="semibold">
                  {p.resolvedIssue?.title ? (p.resolvedIssue.title.replace("[System-Generated (IoT)] ", "").length > 36 ? p.resolvedIssue.title.replace("[System-Generated (IoT)] ", "").substring(0, 33) + "..." : p.resolvedIssue.title.replace("[System-Generated (IoT)] ", "")) : "System Calibration"}
                </text>
                <text x={Math.max(4, Math.min(width - 184, p.x - 90)) + 8} y={Math.max(4, p.y - 75) + 36} fill="#94a3b8" fontSize="7" fontWeight="medium">
                  Tech: {p.resolvedIssue?.assignedStaffName || "Sunil Kumar"}
                </text>
                <text x={Math.max(4, Math.min(width - 184, p.x - 90)) + 8} y={Math.max(4, p.y - 75) + 45} fill="#64748b" fontSize="6.5" fontWeight="medium">
                  Time: {p.resolvedIssue?.resolvedAt ? new Date(p.resolvedIssue.resolvedAt).toLocaleTimeString() : (p.resolvedIssue?.updatedAt ? new Date(p.resolvedIssue.updatedAt).toLocaleTimeString() : "Just now")}
                </text>
              </g>
            </g>
          );
        })}

        {/* Pulsing indicator node on the last point */}
        <circle 
          cx={points[points.length - 1].x} 
          cy={points[points.length - 1].y} 
          r="4.5" 
          fill={themeColor}
        />
        <circle 
          cx={points[points.length - 1].x} 
          cy={points[points.length - 1].y} 
          r="9.5" 
          fill={themeColor}
          className="opacity-30 animate-ping"
        />
      </svg>
    );
  };

  const tempHistory = history.map(h => h.lab_temperature);
  const occupancyHistory = history.map(h => h.library_occupancy);
  const waterHistory = history.map(h => h.water_tank_level);

  const tempResolutions = history.map(h => h.isResolutionTemp || false);
  const occupancyResolutions = history.map(h => h.isResolutionWifi || false);
  const waterResolutions = history.map(h => h.isResolutionWater || false);

  const tempResolvedIssues = history.map(h => h.resolvedTempIssue || null);
  const occupancyResolvedIssues = history.map(h => h.resolvedWifiIssue || null);
  const waterResolvedIssues = history.map(h => h.resolvedWaterIssue || null);

  const currentTempStatus = getTempStatus(lab_temperature);
  const currentOccStatus = getOccupancyStatus(library_occupancy);
  const currentWaterStatus = getWaterStatus(water_tank_level);

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto animate-fade-in">
      {/* Dynamic Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-[32px] border border-border bg-card/45 backdrop-blur-xl dark:shadow-[0_0_40px_-15px_rgba(59,130,246,0.15)] relative overflow-hidden">
        <div className="absolute right-0 top-0 w-[400px] h-[200px] bg-primary/5 blur-[120px] rounded-full -mr-32 -mt-32 pointer-events-none" />
        <div className="space-y-1 relative z-10">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary"></span>
            </span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Wizard of Oz Hardware Simulator</span>
          </div>
          <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-foreground via-foreground to-primary/80 bg-clip-text text-transparent">
            IoT Edge CommandCenter
          </h1>
          <p className="text-xs text-muted-foreground font-medium max-w-xl">
            Real-time sensory tracking, spatial congestion mapping, and closed-loop self-healing automation powered by AMD Kria™ edge intelligence.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0 z-10">
          <Button 
            variant="outline" 
            onClick={resetSim} 
            className="rounded-xl h-10 px-4 gap-2 hover:bg-muted font-bold text-xs shadow-sm bg-background border-border/80"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Reset Baseline
          </Button>
          <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-xl border border-border/50">
            <Button
              variant={activeTab === "telemetry" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setActiveTab("telemetry")}
              className="rounded-lg text-xs font-bold px-3 py-1.5 h-8"
            >
              Sensors
            </Button>
            <Button
              variant={activeTab === "logs" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setActiveTab("logs")}
              className="rounded-lg text-xs font-bold px-3 py-1.5 h-8"
            >
              Audit Trail
            </Button>
          </div>
        </div>
      </div>

      {/* Main Grid View */}
      {activeTab === "telemetry" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card 1: CS Lab 204 AC temperature */}
          <div className="group rounded-[32px] p-6 border border-border/80 bg-card/45 backdrop-blur-xl hover:border-primary/30 transition-all duration-300 dark:shadow-[0_0_30px_-10px_rgba(59,130,246,0.08)] flex flex-col justify-between relative overflow-hidden">
            <div className="absolute right-0 top-0 w-24 h-24 bg-rose-500/5 blur-3xl rounded-full group-hover:bg-rose-500/10 transition-all duration-300 pointer-events-none" />
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-2xl bg-rose-500/10 text-rose-500 border border-rose-500/20 group-hover:scale-110 transition-transform duration-300">
                    <Thermometer className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-foreground">Lab Temperature</h3>
                    <p className="text-[10px] text-muted-foreground font-semibold">Node ID: CS-AP-AC-204</p>
                  </div>
                </div>
                <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold tracking-tight uppercase ${currentTempStatus.color}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${currentTempStatus.dot}`} />
                  {currentTempStatus.label}
                </div>
              </div>

              <div className="py-2 flex items-baseline gap-2">
                <span className="text-5xl font-black tracking-tighter text-foreground tabular-nums">
                  {lab_temperature.toFixed(1)}
                </span>
                <span className="text-xl font-bold text-muted-foreground">°C</span>
              </div>
            </div>

            <div className="mt-4">
              {latestResolvedTemp && (
                <div className="mb-4 p-3.5 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 text-xs font-medium text-emerald-400 space-y-2 animate-fade-in shadow-[0_0_20px_rgba(16,185,129,0.03)] backdrop-blur-sm relative overflow-hidden group">
                  <div className="absolute right-0 top-0 w-16 h-16 bg-emerald-500/10 blur-xl rounded-full pointer-events-none group-hover:bg-emerald-500/20 transition-all duration-300" />
                  
                  <div className="flex items-center justify-between border-b border-emerald-500/10 pb-2">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span className="text-[10px] font-black uppercase tracking-wider text-emerald-300">PREVENTATIVE SYSTEM RESOLVED</span>
                    </div>
                    <span className="text-[9px] font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 px-1.5 py-0.5 rounded">
                      CASE #{latestResolvedTemp.caseId || latestResolvedTemp.id.substring(4, 8).toUpperCase() || "N/A"}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h4 className="font-extrabold text-[11px] text-emerald-300 leading-tight">
                      {latestResolvedTemp.title.replace("[System-Generated (IoT)] ", "")}
                    </h4>
                    <p className="text-[9.5px] text-emerald-400/80 leading-relaxed font-semibold italic">
                      Root Cause: {latestResolvedTemp.description.includes("Predicted root cause:") ? latestResolvedTemp.description.split("Predicted root cause:")[1].split(".")[0].trim() : "System threshold drift detected and recalibrated."}
                    </p>
                    <p className="text-[9px] text-emerald-500/70 leading-normal line-clamp-2">
                      {latestResolvedTemp.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-[9px] font-bold text-emerald-300 border-t border-emerald-500/10 mt-1">
                    <span className="flex items-center gap-1">
                      <Wrench className="h-3 w-3 text-emerald-400" /> Staff: {latestResolvedTemp.assignedStaffName || "Sunil Kumar"}
                    </span>
                    <span>
                      Resolved: {latestResolvedTemp.resolvedAt ? new Date(latestResolvedTemp.resolvedAt).toLocaleTimeString() : new Date(latestResolvedTemp.updatedAt).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between text-[10px] font-semibold text-muted-foreground mb-2">
                <span>Safe Limit: 28.0°C</span>
                <span>Interval: 5s</span>
              </div>
              <div className="rounded-2xl border border-border/40 p-2 bg-muted/10">
                {generateSparkline(tempHistory, "stroke-rose-500", "tempGrad", tempResolutions, tempResolvedIssues)}
              </div>
            </div>
          </div>

          {/* Card 2: Wifi Occupancy */}
          <div className="group rounded-[32px] p-6 border border-border/80 bg-card/45 backdrop-blur-xl hover:border-primary/30 transition-all duration-300 dark:shadow-[0_0_30px_-10px_rgba(59,130,246,0.08)] flex flex-col justify-between relative overflow-hidden">
            <div className="absolute right-0 top-0 w-24 h-24 bg-blue-500/5 blur-3xl rounded-full group-hover:bg-blue-500/10 transition-all duration-300 pointer-events-none" />
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-2xl bg-blue-500/10 text-blue-500 border border-blue-500/20 group-hover:scale-110 transition-transform duration-300">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-foreground">Library Occupancy</h3>
                    <p className="text-[10px] text-muted-foreground font-semibold">Node ID: LIB-WF-NODE-03</p>
                  </div>
                </div>
                <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold tracking-tight uppercase ${currentOccStatus.color}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${currentOccStatus.dot}`} />
                  {currentOccStatus.label}
                </div>
              </div>

              <div className="py-2 flex items-baseline gap-2">
                <span className="text-5xl font-black tracking-tighter text-foreground tabular-nums">
                  {library_occupancy}
                </span>
                <span className="text-base font-bold text-muted-foreground">clients</span>
              </div>
            </div>

            <div className="mt-4">
              {latestResolvedWifi && (
                <div className="mb-4 p-3.5 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 text-xs font-medium text-emerald-400 space-y-2 animate-fade-in shadow-[0_0_20px_rgba(16,185,129,0.03)] backdrop-blur-sm relative overflow-hidden group">
                  <div className="absolute right-0 top-0 w-16 h-16 bg-emerald-500/10 blur-xl rounded-full pointer-events-none group-hover:bg-emerald-500/20 transition-all duration-300" />
                  
                  <div className="flex items-center justify-between border-b border-emerald-500/10 pb-2">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span className="text-[10px] font-black uppercase tracking-wider text-emerald-300">PREVENTATIVE SYSTEM RESOLVED</span>
                    </div>
                    <span className="text-[9px] font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 px-1.5 py-0.5 rounded">
                      CASE #{latestResolvedWifi.caseId || latestResolvedWifi.id.substring(4, 8).toUpperCase() || "N/A"}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h4 className="font-extrabold text-[11px] text-emerald-300 leading-tight">
                      {latestResolvedWifi.title.replace("[System-Generated (IoT)] ", "")}
                    </h4>
                    <p className="text-[9.5px] text-emerald-400/80 leading-relaxed font-semibold italic">
                      Root Cause: {latestResolvedWifi.description.includes("Predicted root cause:") ? latestResolvedWifi.description.split("Predicted root cause:")[1].split(".")[0].trim() : "System threshold drift detected and recalibrated."}
                    </p>
                    <p className="text-[9px] text-emerald-500/70 leading-normal line-clamp-2">
                      {latestResolvedWifi.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-[9px] font-bold text-emerald-300 border-t border-emerald-500/10 mt-1">
                    <span className="flex items-center gap-1">
                      <Wrench className="h-3 w-3 text-emerald-400" /> Staff: {latestResolvedWifi.assignedStaffName || "Sunil Kumar"}
                    </span>
                    <span>
                      Resolved: {latestResolvedWifi.resolvedAt ? new Date(latestResolvedWifi.resolvedAt).toLocaleTimeString() : new Date(latestResolvedWifi.updatedAt).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between text-[10px] font-semibold text-muted-foreground mb-2">
                <span>Threshold: 170 clients</span>
                <span>Interval: 5s</span>
              </div>
              <div className="rounded-2xl border border-border/40 p-2 bg-muted/10">
                {generateSparkline(occupancyHistory, "stroke-blue-500", "occGrad", occupancyResolutions, occupancyResolvedIssues)}
              </div>
            </div>
          </div>

          {/* Card 3: Water Reservoir */}
          <div className="group rounded-[32px] p-6 border border-border/80 bg-card/45 backdrop-blur-xl hover:border-primary/30 transition-all duration-300 dark:shadow-[0_0_30px_-10px_rgba(59,130,246,0.08)] flex flex-col justify-between relative overflow-hidden">
            <div className="absolute right-0 top-0 w-24 h-24 bg-emerald-500/5 blur-3xl rounded-full group-hover:bg-emerald-500/10 transition-all duration-300 pointer-events-none" />
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 group-hover:scale-110 transition-transform duration-300">
                    <Droplets className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-foreground">Water Reservoir</h3>
                    <p className="text-[10px] text-muted-foreground font-semibold">Node ID: RSV-LVL-TNK-01</p>
                  </div>
                </div>
                <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold tracking-tight uppercase ${currentWaterStatus.color}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${currentWaterStatus.dot}`} />
                  {currentWaterStatus.label}
                </div>
              </div>

              <div className="py-2 flex items-baseline gap-2">
                <span className="text-5xl font-black tracking-tighter text-foreground tabular-nums">
                  {water_tank_level.toFixed(1)}
                </span>
                <span className="text-xl font-bold text-muted-foreground">%</span>
              </div>
            </div>

            <div className="mt-4">
              {latestResolvedWater && (
                <div className="mb-4 p-3.5 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 text-xs font-medium text-emerald-400 space-y-2 animate-fade-in shadow-[0_0_20px_rgba(16,185,129,0.03)] backdrop-blur-sm relative overflow-hidden group">
                  <div className="absolute right-0 top-0 w-16 h-16 bg-emerald-500/10 blur-xl rounded-full pointer-events-none group-hover:bg-emerald-500/20 transition-all duration-300" />
                  
                  <div className="flex items-center justify-between border-b border-emerald-500/10 pb-2">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span className="text-[10px] font-black uppercase tracking-wider text-emerald-300">PREVENTATIVE SYSTEM RESOLVED</span>
                    </div>
                    <span className="text-[9px] font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 px-1.5 py-0.5 rounded">
                      CASE #{latestResolvedWater.caseId || latestResolvedWater.id.substring(4, 8).toUpperCase() || "N/A"}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h4 className="font-extrabold text-[11px] text-emerald-300 leading-tight">
                      {latestResolvedWater.title.replace("[System-Generated (IoT)] ", "")}
                    </h4>
                    <p className="text-[9.5px] text-emerald-400/80 leading-relaxed font-semibold italic">
                      Root Cause: {latestResolvedWater.description.includes("Predicted root cause:") ? latestResolvedWater.description.split("Predicted root cause:")[1].split(".")[0].trim() : "System threshold drift detected and recalibrated."}
                    </p>
                    <p className="text-[9px] text-emerald-500/70 leading-normal line-clamp-2">
                      {latestResolvedWater.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-[9px] font-bold text-emerald-300 border-t border-emerald-500/10 mt-1">
                    <span className="flex items-center gap-1">
                      <Wrench className="h-3 w-3 text-emerald-400" /> Staff: {latestResolvedWater.assignedStaffName || "Sunil Kumar"}
                    </span>
                    <span>
                      Resolved: {latestResolvedWater.resolvedAt ? new Date(latestResolvedWater.resolvedAt).toLocaleTimeString() : new Date(latestResolvedWater.updatedAt).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between text-[10px] font-semibold text-muted-foreground mb-2">
                <span>Crit. Alert: &lt; 45%</span>
                <span>Interval: 5s</span>
              </div>
              <div className="rounded-2xl border border-border/40 p-2 bg-muted/10">
                {generateSparkline(waterHistory, "stroke-emerald-500", "waterGrad", waterResolutions, waterResolvedIssues)}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Audit Trail View */
        <div className="p-6 rounded-[32px] border border-border bg-card/45 backdrop-blur-xl dark:shadow-[0_0_40px_-15px_rgba(59,130,246,0.15)]">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="h-4 w-4 text-primary" />
            <h2 className="font-bold text-sm">IoT Automated Operations Log</h2>
          </div>
          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
            {iotAudits.length === 0 ? (
              <div className="py-12 text-center text-xs text-muted-foreground italic">
                No telemetry watchdog events recorded in this cycle. Force a threshold breach to populate.
              </div>
            ) : (
              iotAudits.map((log) => (
                <div key={log.id} className="flex items-start justify-between gap-4 p-3.5 rounded-xl border border-border/50 bg-muted/20 hover:bg-muted/40 transition-colors">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold uppercase bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded">
                        {log.action}
                      </span>
                      <span className="text-xs font-bold text-foreground">
                        {log.actorName}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground/90 font-medium">
                      {log.details}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <span className="text-[10px] text-muted-foreground font-semibold flex items-center gap-1.5">
                      <Clock className="h-3 w-3" />
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                    <span className="text-[9px] font-extrabold uppercase text-muted-foreground/50 tracking-tighter">
                      Entity: {log.targetEntity}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Subpanels: Hardware Spec & Live Self-Healing Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: AMD Hardware SOM Board Specification (non-negotiable hardware pitch) */}
        <div className="lg:col-span-5 rounded-[32px] p-6 border border-border bg-card/45 backdrop-blur-xl dark:shadow-[0_0_30px_-10px_rgba(59,130,246,0.08)] flex flex-col justify-between overflow-hidden relative">
          <div className="absolute right-0 bottom-0 w-48 h-48 bg-primary/5 blur-[80px] rounded-full -mr-16 -mb-16 pointer-events-none" />
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border/60">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                  <Cpu className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-foreground">Infrastructure Hardware</h3>
                  <p className="text-[10px] text-muted-foreground font-semibold">AMD Kria™ SOM Pitch Module</p>
                </div>
              </div>
              <Badge className="bg-primary hover:bg-primary font-bold text-[10px] border-none uppercase tracking-wide">SOM Active</Badge>
            </div>

            <div className="space-y-3.5">
              <div className="p-3 rounded-2xl bg-muted/20 border border-border/50 space-y-1.5">
                <div className="flex justify-between text-[11px] font-semibold text-muted-foreground">
                  <span>Target Node Processor:</span>
                  <span className="text-foreground font-bold">AMD Kria™ K26 SOM</span>
                </div>
                <div className="flex justify-between text-[11px] font-semibold text-muted-foreground">
                  <span>Architecture:</span>
                  <span className="text-foreground font-bold">Zynq® UltraScale+™ MPSoC</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-2xl bg-muted/20 border border-border/50 text-center">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tight block mb-0.5">Calculated Latency</span>
                  <span className="text-2xl font-black text-primary tabular-nums">
                    {processing_latency.toFixed(1)} <span className="text-xs font-bold text-muted-foreground">ms</span>
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-muted/20 border border-border/50 text-center">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tight block mb-0.5">Core Efficiency</span>
                  <span className="text-2xl font-black text-emerald-500">
                    1.4 <span className="text-xs font-bold text-muted-foreground">TOPS</span>
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 text-xs font-semibold">
                <div className="flex justify-between text-[11px] text-muted-foreground border-b border-border/30 pb-1.5">
                  <span>FPGA Fabrics Logic:</span>
                  <span className="text-foreground font-bold">44.2% Utilized</span>
                </div>
                <div className="flex justify-between text-[11px] text-muted-foreground border-b border-border/30 pb-1.5">
                  <span>Simulated Board Temperature:</span>
                  <span className="text-foreground font-bold">48.2°C (Healthy)</span>
                </div>
                <div className="flex justify-between text-[11px] text-muted-foreground pb-0.5">
                  <span>System Memory:</span>
                  <span className="text-foreground font-bold">62% of 4GB DDR4</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-5 mt-4 border-t border-border/60">
            <div className="flex items-center gap-2 bg-primary/5 rounded-2xl p-3.5 border border-primary/10">
              <Zap className="h-4 w-4 text-primary shrink-0 animate-pulse" />
              <p className="text-[10px] text-muted-foreground leading-relaxed font-semibold">
                AMD Zynq™ chip empowers true real-time object classification and thermal gradient prediction directly at the school's gate.
              </p>
            </div>
          </div>
        </div>

        {/* Right Side: Predictive Tickets Dispatched Log & Live Status */}
        <div className="lg:col-span-7 rounded-[32px] p-6 border border-border bg-card/45 backdrop-blur-xl dark:shadow-[0_0_30px_-10px_rgba(59,130,246,0.08)] flex flex-col justify-between overflow-hidden">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border/60">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-foreground">Self-Healing Dispatch Queue</h3>
                  <p className="text-[10px] text-muted-foreground font-semibold">Live System-Generated IoT Actions</p>
                </div>
              </div>
              <Badge variant="secondary" className="font-bold text-[10px] border-none bg-amber-500/10 text-amber-500">
                {iotIssues.length} Incidents
              </Badge>
            </div>

            <div className="space-y-3 max-h-[280px] overflow-y-auto pr-2">
              {iotIssues.length === 0 ? (
                <div className="py-16 text-center text-xs text-muted-foreground italic space-y-2">
                  <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto opacity-40" />
                  <p>All edge nodes reports operating within normal parameters.</p>
                </div>
              ) : (
                iotIssues.map((issue) => (
                  <div key={issue.id} className="p-4 rounded-2xl border border-border bg-muted/10 hover:bg-muted/20 transition-all flex flex-col md:flex-row justify-between md:items-center gap-4 relative overflow-hidden group">
                    <div className="space-y-2 max-w-md">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[9px] font-extrabold uppercase bg-rose-500/10 text-rose-500 border border-rose-500/20 px-2 py-0.5 rounded">
                          {issue.severity}
                        </span>
                        <span className="text-[9px] font-extrabold uppercase bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded">
                          {issue.status}
                        </span>
                        <span className="text-[10px] font-bold text-primary">
                          {issue.id}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-foreground line-clamp-1">
                        {issue.title}
                      </h4>
                      <p className="text-[10px] text-muted-foreground line-clamp-2 leading-relaxed">
                        {issue.description}
                      </p>
                      <div className="flex items-center gap-3 text-[10px] text-muted-foreground font-semibold pt-0.5">
                        <span className="flex items-center gap-1"><Wrench className="h-3 w-3 text-muted-foreground" /> Tech: {issue.assignedStaffName || "Unassigned"}</span>
                        <span>•</span>
                        <span>Location: {issue.building} ({issue.area})</span>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center md:flex-col justify-end gap-2.5 pt-2 md:pt-0 border-t md:border-none border-border/50">
                      {issue.status !== "resolved" ? (
                        <Button 
                          onClick={() => handleResolveTicket(issue.id)}
                          className="w-full md:w-auto h-8 text-[10px] font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg shadow-sm"
                        >
                          Resolve Preventatively
                        </Button>
                      ) : (
                        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-xl">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Resolved
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Demonstration Panel for Hackathon Pitch */}
      <div className="rounded-[32px] p-6 border border-border bg-card/45 backdrop-blur-xl dark:shadow-[0_0_40px_-15px_rgba(59,130,246,0.15)] relative overflow-hidden">
        <div className="absolute right-0 top-0 w-[300px] h-[150px] bg-amber-500/5 blur-[90px] rounded-full pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-1 max-w-xl">
            <div className="flex items-center gap-2">
              <div className="p-1 rounded bg-amber-500/15 border border-amber-500/20 text-amber-500">
                <Play className="h-3.5 w-3.5 fill-amber-500" />
              </div>
              <h2 className="font-extrabold text-sm text-foreground">Slingshot Hackathon Judge Portal</h2>
            </div>
            <p className="text-xs text-muted-foreground font-medium leading-relaxed">
              Use these override triggers to immediately demonstrate autonomous threshold breaches. Watch the watchdog auto-create a preventative ticket and assign it to a staff member in under 5 seconds.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button 
              onClick={triggerSpike}
              className="rounded-xl h-10 px-4 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold gap-2 border border-rose-700/30 shadow-md"
            >
              <Zap className="h-3.5 w-3.5 fill-white" />
              Simulate Heat Spike (&ge;28°C)
            </Button>
            <Button 
              onClick={triggerWifiCongestion}
              className="rounded-xl h-10 px-4 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold gap-2 border border-blue-700/30 shadow-md"
            >
              <Users className="h-3.5 w-3.5" />
              Overcrowd Wi-Fi
            </Button>
            <Button 
              onClick={triggerWaterDrain}
              className="rounded-xl h-10 px-4 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold gap-2 border border-emerald-700/30 shadow-md"
            >
              <Droplets className="h-3.5 w-3.5" />
              Drain Water Tank
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
