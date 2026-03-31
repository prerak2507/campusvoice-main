"use client";

import { useAuth } from "@/contexts/AuthContext";
import { AuditLogViewer, DataManagement } from "@/components/shared";
import { Server, Activity, AlertCircle, Database, TerminalSquare, Globe, MapPin, Box, Layers3, Zap, Wrench, ShieldCheck, UserCog } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function DeveloperDashboard() {
  const { user } = useAuth();
  const router = useRouter();

  return (
    <div className="space-y-8 animate-fade-in w-full max-w-7xl mx-auto px-1 md:px-0 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Badge variant="outline" className="mb-2 font-black uppercase tracking-widest text-[9px] border-primary/20 text-primary">System Orchestrator</Badge>
          <h1 className="text-3xl font-black tracking-tight text-foreground flex items-center gap-2">
            Control Center <span className="text-xl">🛠️</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1 font-sans">Institutional node management and global system state control.</p>
        </div>
        <div className="flex gap-3">
          <Button 
            className="bg-primary hover:bg-primary/90 text-white font-black text-[10px] uppercase tracking-widest rounded-xl shadow-lg shadow-primary/20 px-6 h-12 transition-all"
            onClick={() => router.push("/dashboard/developer/terminal")}
          >
            <Zap className="h-4 w-4 mr-2" /> Launch Terminal
          </Button>
        </div>
      </div>

      {/* Stats Cluster */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Nodes Online", val: "12", icon: Server, color: "text-blue-500", bg: "bg-blue-500/10" },
          { label: "Avg Latency", val: "45ms", icon: Activity, color: "text-emerald-500", bg: "bg-emerald-500/10" },
          { label: "Protocol Faults", val: "0.01%", icon: AlertCircle, color: "text-red-500", bg: "bg-red-500/10" },
          { label: "Steady Connections", val: "840", icon: Database, color: "text-orange-500", bg: "bg-orange-500/10" },
        ].map((s) => (
          <Card key={s.label} className="shadow-sm border-border/50 bg-card/60 backdrop-blur-xl">
            <CardContent className="p-5 flex flex-col justify-between h-full">
               <div className="flex justify-between items-start mb-2">
                 <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{s.label}</span>
                 <div className={cn("p-2 rounded-xl", s.bg, s.color)}>
                   <s.icon className="h-4 w-4" />
                 </div>
               </div>
               <div>
                 <div className="text-2xl font-black text-foreground">{s.val}</div>
               </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Simplified Core Orchestration */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <Card 
           className="group hover:border-primary/50 transition-all cursor-pointer border-border/40 bg-card/40 backdrop-blur-md"
           onClick={() => router.push("/dashboard/developer/structure")}
         >
            <CardContent className="p-6 flex items-center gap-4">
                <div className="p-4 rounded-2xl bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                   <Wrench className="h-6 w-6" />
                </div>
                <div>
                   <h3 className="font-black text-sm uppercase tracking-tight">Structural Settings</h3>
                   <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-0.5">Propagate Global States</p>
                </div>
            </CardContent>
         </Card>
         <Card 
           className="group hover:border-primary/50 transition-all cursor-pointer border-border/40 bg-card/40 backdrop-blur-md"
           onClick={() => router.push("/dashboard/developer/admin-access")}
         >
            <CardContent className="p-6 flex items-center gap-4">
                <div className="p-4 rounded-2xl bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                   <UserCog className="h-6 w-6" />
                </div>
                <div>
                   <h3 className="font-black text-sm uppercase tracking-tight">Admin Assignment</h3>
                   <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-0.5">Manage Privileges</p>
                </div>
            </CardContent>
         </Card>
         <Card 
           className="group hover:border-primary/50 transition-all cursor-pointer border-border/40 bg-card/40 backdrop-blur-md"
           onClick={() => router.push("/dashboard/developer/audit")}
         >
            <CardContent className="p-6 flex items-center gap-4">
                <div className="p-4 rounded-2xl bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                   <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                   <h3 className="font-black text-sm uppercase tracking-tight">Security Audit</h3>
                   <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-0.5">Trace Protocol Events</p>
                </div>
            </CardContent>
         </Card>
      </div>

      {/* Main Grid: Data & Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
         <div className="bg-card/40 backdrop-blur-2xl border border-border/50 rounded-3xl p-8 shadow-2xl shadow-black/5 flex flex-col h-[700px]">
            <div className="flex items-center justify-between mb-8">
               <h2 className="font-black text-xl tracking-tight uppercase">System Data Sync</h2>
               <Badge className="bg-primary/5 text-primary border-none text-[9px] font-black px-3 py-1">REAL-TIME</Badge>
            </div>
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
               <DataManagement />
            </div>
         </div>
         <div className="bg-card/40 backdrop-blur-2xl border border-border/50 rounded-3xl p-8 shadow-2xl shadow-black/5 flex flex-col h-[700px]">
            <div className="flex items-center justify-between mb-8">
               <h2 className="font-black text-xl tracking-tight uppercase">Audit Stream</h2>
               <Badge className="bg-primary/5 text-primary border-none text-[9px] font-black px-3 py-1">IMMUTABLE</Badge>
            </div>
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
               <AuditLogViewer />
            </div>
         </div>
      </div>
    </div>
  );
}
