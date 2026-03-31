"use client";

import { useAuth } from "@/contexts/AuthContext";
import { AuditLogViewer, DataManagement } from "@/components/shared";
import { Server, Activity, AlertCircle, Database, TerminalSquare, Globe, MapPin, Box, Layers3, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function DeveloperDashboard() {
  const { user } = useAuth();

  return (
    <div className="space-y-6 animate-fade-in w-full max-w-7xl mx-auto px-1 md:px-0 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            Welcome back, {user?.name.split(" ")[0]} <span className="text-xl">👋</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Here's your system telemetry overview</p>
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-md shadow-sm">
          <TerminalSquare className="h-4 w-4 mr-2" /> Global Terminal
        </Button>
      </div>

      {/* Stats Cluster */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-sm border-border bg-card">
          <CardContent className="p-5 flex flex-col justify-between h-full">
             <div className="flex justify-between items-start mb-2">
               <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Active Nodes</span>
               <div className="p-2 rounded-md bg-blue-500/10 text-blue-500">
                 <Server className="h-4 w-4" />
               </div>
             </div>
             <div>
               <div className="text-3xl font-bold text-foreground">12</div>
               <div className="text-xs text-muted-foreground mt-1">Systems online</div>
             </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border bg-card">
          <CardContent className="p-5 flex flex-col justify-between h-full">
             <div className="flex justify-between items-start mb-2">
               <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">API Latency</span>
               <div className="p-2 rounded-md bg-emerald-500/10 text-emerald-500">
                 <Activity className="h-4 w-4" />
               </div>
             </div>
             <div>
               <div className="text-3xl font-bold text-foreground">45ms</div>
               <div className="text-xs text-muted-foreground mt-1">Global average</div>
             </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border bg-card">
          <CardContent className="p-5 flex flex-col justify-between h-full">
             <div className="flex justify-between items-start mb-2">
               <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Error Rate</span>
               <div className="p-2 rounded-md bg-red-500/10 text-red-500">
                 <AlertCircle className="h-4 w-4" />
               </div>
             </div>
             <div>
               <div className="text-3xl font-bold text-foreground">0.01%</div>
               <div className="text-xs text-muted-foreground mt-1">Below critical threshold</div>
             </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border bg-card">
          <CardContent className="p-5 flex flex-col justify-between h-full">
             <div className="flex justify-between items-start mb-2">
               <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">DB Connections</span>
               <div className="p-2 rounded-md bg-orange-500/10 text-orange-500">
                 <Database className="h-4 w-4" />
               </div>
             </div>
             <div>
               <div className="text-3xl font-bold text-foreground">840</div>
               <div className="text-xs text-muted-foreground mt-1">Steady pool usage</div>
             </div>
          </CardContent>
        </Card>
      </div>

      {/* Spatial Orchestration Hub */}
      <div className="mt-8">
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Layers3 className="h-5 w-5 text-primary" /> Spatial Orchestration Hub
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: "Pulse", desc: "Heatmap Telemetry", icon: MapPin, color: "text-red-500", bg: "bg-red-500/10", url: "/dashboard/developer/pulse" },
            { title: "Geofence", desc: "Boundary Protocol", icon: Globe, color: "text-blue-500", bg: "bg-blue-500/10", url: "/dashboard/developer/geofence" },
            { title: "Structural", desc: "Building Hierarchy", icon: Box, color: "text-amber-500", bg: "bg-amber-500/10", url: "/dashboard/developer/structural" },
            { title: "Asset", desc: "Infrastructure Nodes", icon: Database, color: "text-emerald-500", bg: "bg-emerald-500/10", url: "/dashboard/developer/asset" },
          ].map((node) => (
            <Link key={node.title} href={node.url}>
              <Card className="hover:border-primary/50 transition-all cursor-pointer group bg-card/60 backdrop-blur-sm border-border/50">
                <CardContent className="p-5">
                  <div className="flex items-center gap-4">
                    <div className={cn("p-2.5 rounded-xl transition-all group-hover:scale-110", node.bg, node.color)}>
                      <node.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm">{node.title}</h3>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">{node.desc}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Main Grid: Data & Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
         <div className="bg-card border border-border rounded-xl p-6 shadow-sm overflow-hidden flex flex-col h-[700px]">
            <div className="flex items-center gap-3 mb-6">
               <h2 className="font-bold text-lg">Data Operations</h2>
            </div>
            <div className="flex-1 overflow-y-auto pr-2">
               <DataManagement />
            </div>
         </div>
         <div className="bg-card border border-border rounded-xl p-6 shadow-sm overflow-hidden flex flex-col h-[700px]">
            <div className="flex items-center gap-3 mb-6">
               <h2 className="font-bold text-lg">Live Telemetry</h2>
            </div>
            <div className="flex-1 overflow-y-auto pr-2">
               <AuditLogViewer />
            </div>
         </div>
      </div>
    </div>
  );
}
