"use client";

import { useState, useEffect } from "react";
import { getIssuesByBuilding, subscribeToStore, Issue } from "@/lib/mock-data";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, AlertCircle, CheckCircle2, Cloud } from "lucide-react";
import { cn } from "@/lib/utils";

interface HeatmapOverlayProps {
  buildingName: string;
}

export function HeatmapOverlay({ buildingName }: HeatmapOverlayProps) {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [, setTick] = useState(0);

  useEffect(() => {
    setIssues(getIssuesByBuilding(buildingName));
    return subscribeToStore(() => {
      setIssues(getIssuesByBuilding(buildingName));
      setTick(t => t + 1);
    });
  }, [buildingName]);

  const unresolvedCount = issues.filter(i => i.status !== "resolved").length;
  const criticalCount = issues.filter(i => i.severity === "critical" || i.severity === "high").length;

  return (
    <Card className="w-80 shadow-2xl border-primary/20 bg-card/95 backdrop-blur-2xl animate-in zoom-in-95 duration-300 rounded-[32px] overflow-hidden">
      <div className="absolute top-0 right-0 p-4 opacity-10">
         <Activity className="h-20 w-20 text-primary" />
      </div>
      <CardContent className="p-8 space-y-6 relative z-10">
        <div className="space-y-1">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Node Telemetry</p>
          <h3 className="text-xl font-black tracking-tight">{buildingName}</h3>
        </div>

        <div className="grid grid-cols-2 gap-4">
           <div className="p-4 rounded-2xl bg-muted/30 border border-border/40">
              <p className="text-[9px] font-bold text-muted-foreground uppercase mb-1">Active Faults</p>
              <div className="flex items-center gap-2">
                 <span className="text-2xl font-black tabular-nums">{unresolvedCount}</span>
                 {unresolvedCount > 5 && <AlertCircle className="h-4 w-4 text-red-500 animate-pulse" />}
              </div>
           </div>
           <div className="p-4 rounded-2xl bg-muted/30 border border-border/40">
              <p className="text-[9px] font-bold text-muted-foreground uppercase mb-1">Risk Index</p>
              <div className="flex items-center gap-2">
                 <span className={cn("text-2xl font-black tabular-nums", criticalCount > 0 ? "text-red-500" : "text-emerald-500")}>
                    {criticalCount > 0 ? "HIGH" : "SAFE"}
                 </span>
              </div>
           </div>
        </div>

        <div className="space-y-3">
           <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">Issue Concentration Heatmap</p>
           <div className="h-3 w-full bg-muted/20 rounded-full overflow-hidden flex gap-1 p-0.5">
              {Array.from({ length: 12 }).map((_, i) => {
                 const intensity = Math.random() * issues.length;
                 return (
                    <div 
                      key={i} 
                      className={cn("h-full flex-1 rounded-full transition-all duration-700", 
                        intensity > 3 ? "bg-red-500" : 
                        intensity > 1.5 ? "bg-orange-500" : 
                        intensity > 0.5 ? "bg-amber-500" : "bg-emerald-500/20"
                      )} 
                    />
                 );
              })}
           </div>
        </div>

        <div className="pt-4 border-t border-border/40 flex items-center justify-between">
           <div className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Operational Hub</span>
           </div>
           <Badge variant="outline" className="text-[8px] font-black bg-primary/5 uppercase">
              Live Stream
           </Badge>
        </div>
      </CardContent>
    </Card>
  );
}
