"use client";

import { useAuth } from "@/contexts/AuthContext";
import { CommunityReports } from "@/components/shared";
import { BookOpen, CheckCircle2, AlertTriangle, FileCheck, Shield, Trophy } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import { useState, useEffect } from "react";
import { getIssueStats, getWarnings, subscribeToStore } from "@/lib/mock-data";

export default function FacultyDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    academicReports: 0,
    resolved: 0,
    reputation: 0,
    warnings: 0
  });

  const loadStats = () => {
    if (!user) return;
    const issueStats = getIssueStats();
    const myWarnings = getWarnings(user.id).length;
    setStats({
      academicReports: issueStats.byCategory["Infrastructure"] || 0, // Mocking academic as infrastructure category for now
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
        <Button className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-md shadow-sm">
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
    </div>
  );
}
