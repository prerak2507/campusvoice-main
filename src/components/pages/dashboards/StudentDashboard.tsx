"use client";

import { useState, useEffect } from "react";
import { getIssues, subscribeToStore } from "@/lib/mock-data";
import { useAuth } from "@/contexts/AuthContext";
import { Issue } from "@/lib/mock-data";
import { 
  Card, CardContent, CardHeader, CardTitle, CardDescription 
} from "@/components/ui/card";
import { 
  Activity, AlertTriangle, CheckCircle2, FileText, 
  MapPin, Shield, Clock, Plus, Trophy, FilePlus2, Flame
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function StudentDashboard() {
  const { user } = useAuth();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [stats, setStats] = useState({
    reported: 0,
    resolved: 0,
    reputation: 0,
    warnings: 0,
  });

  const loadData = () => {
    if (!user) return;
    const { getIssues, getWarnings } = require("@/lib/mock-data"); // Dynamic import to avoid cycles if any
    const allIssues = getIssues();
    const myIssues = allIssues.filter((i: any) => i.reporterId === user.id);
    const resolved = myIssues.filter((i: any) => i.status === "resolved").length;
    const myWarnings = getWarnings(user.id).length;
    
    setIssues(myIssues.slice(0, 5));
    setStats({
      reported: myIssues.length,
      resolved,
      reputation: user.trustPoints || 0,
      warnings: myWarnings,
    });
  };

  useEffect(() => {
    loadData();
    const unsubscribe = subscribeToStore(loadData);
    return () => unsubscribe();
  }, [user]);

  return (
    <div className="space-y-6 animate-fade-in w-full max-w-7xl mx-auto px-1 md:px-0">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            Welcome back, {user?.name.split(" ")[0]} <span className="text-xl">👋</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Here's your activity overview</p>
        </div>
        <Link href="/dashboard/student/report">
          <Button className="bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md shadow-sm">
            <Plus className="h-4 w-4 mr-2" /> New Report
          </Button>
        </Link>
      </div>

      {/* Stats Cluster */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-sm border-border bg-card">
          <CardContent className="p-5 flex flex-col justify-between h-full">
             <div className="flex justify-between items-start mb-2">
               <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Reports</span>
               <div className="p-2 rounded-md bg-blue-500/10 text-blue-500">
                 <FileText className="h-4 w-4" />
               </div>
             </div>
             <div>
               <div className="text-3xl font-bold text-foreground">{stats.reported}</div>
               <div className="text-xs text-muted-foreground mt-1">All time</div>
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
               <div className="text-xs text-muted-foreground mt-1">Total resolved</div>
             </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border bg-card">
          <CardContent className="p-5 flex flex-col justify-between h-full">
             <div className="flex justify-between items-start mb-2">
               <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Trust Points</span>
               <div className="p-2 rounded-md bg-purple-500/10 text-purple-500">
                 <Shield className="h-4 w-4" />
               </div>
             </div>
             <div>
               <div className="text-3xl font-bold text-foreground">{stats.reputation}</div>
               <div className="text-xs text-muted-foreground mt-1">{stats.reputation < 50 ? "Low trust level" : "Good trust level"}</div>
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
               <div className="text-3xl font-bold text-foreground">0</div>
               <div className="text-xs text-muted-foreground mt-1">Active warnings</div>
             </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col: Recent Reports */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between px-1">
             <div className="flex items-center gap-2 text-foreground font-semibold text-lg">
                <Activity className="h-5 w-5 text-blue-500" />
                My Recent Reports
             </div>
             <Link href="/dashboard/student/my-reports" className="text-sm text-blue-500 font-medium hover:underline">
               View all
             </Link>
          </div>

          <div className="space-y-4">
             {issues.length === 0 ? (
                <div className="p-12 text-center rounded-xl border border-border bg-card text-muted-foreground">
                   No recent reports found.
                </div>
             ) : (
                issues.map((issue) => (
                  <div key={issue.id} className="rounded-xl border border-border bg-card overflow-hidden shrink-0 shadow-sm relative group">
                    {/* Urgency top border indicator */}
                    <div className={cn("absolute top-0 left-0 w-full h-[3px]", 
                      issue.severity === "critical" || issue.severity === "high" ? "bg-orange-500" :
                      issue.severity === "medium" ? "bg-yellow-500" : "bg-blue-500"
                    )} />
                    
                    <div className="p-5">
                       <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-2 flex-wrap">
                             <Badge variant="secondary" className="bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 text-[10px] uppercase font-bold tracking-wider px-2 py-0 border-none">
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mr-1.5"></span> Campus
                             </Badge>
                             <Badge variant="outline" className="text-[10px] text-muted-foreground border-border bg-muted/30 uppercase tracking-widest px-2 py-0">
                               {issue.category}
                             </Badge>
                             {(issue.severity === "critical" || issue.severity === "high") && (
                                <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest bg-red-500/10 px-1.5 py-0.5 rounded">High</span>
                             )}
                          </div>
                          <Badge variant="outline" className="capitalize text-xs text-muted-foreground border-border bg-muted/50 rounded-md">
                             {issue.status}
                          </Badge>
                       </div>

                       <h3 className="font-bold text-foreground text-lg mb-2">{issue.title}</h3>
                       <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                          {issue.description}
                       </p>

                       <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
                          <MapPin className="h-3.5 w-3.5 shrink-0" /> {issue.building} {issue.area && `- ${issue.area}`}
                       </div>

                       <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-4 border-t border-border/50 gap-4">
                          <span className="text-xs text-muted-foreground">
                             {new Date(issue.createdAt).toLocaleDateString()}
                          </span>
                          <div className="flex items-center gap-3">
                             <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
                               <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2h0a3.13 3.13 0 0 1 3 3.88Z"/></svg>
                               {issue.upvotes}
                             </div>
                             <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
                               <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22h0a3.13 3.13 0 0 1-3-3.88Z"/></svg>
                               {issue.downvotes}
                             </div>
                          </div>
                       </div>
                    </div>
                  </div>
                ))
             )}
          </div>
        </div>

        {/* Right Col: Auxiliary Cards */}
        <div className="space-y-6">
           <Card className="shadow-sm border-border bg-card">
              <CardContent className="p-5">
                 <div className="flex items-center gap-2 text-foreground font-semibold mb-6">
                    <Clock className="h-4 w-4 text-blue-500" />
                    Monthly Reports
                 </div>
                 
                 <div className="flex items-baseline justify-between mb-2">
                    <div className="text-4xl font-bold">{stats.reported}</div>
                    <div className="text-sm text-muted-foreground">of {user?.monthlyReportLimit || 7}</div>
                 </div>
                 
                 <Progress value={(stats.reported / (user?.monthlyReportLimit || 7)) * 100} className="h-2 bg-muted mb-3" />
                 
                 <p className="text-xs text-muted-foreground">
                    {Math.max(0, (user?.monthlyReportLimit || 7) - stats.reported)} reports remaining this month
                 </p>
              </CardContent>
           </Card>

           <Card className="shadow-sm border-border bg-card">
              <CardContent className="p-5">
                 <div className="flex items-center gap-2 text-foreground font-semibold mb-6">
                    <Shield className="h-4 w-4 text-purple-500" />
                    Trust Score
                 </div>
                 
                 <div className="flex items-center gap-3 mb-4">
                    <div className="text-4xl font-bold text-red-500">{stats.reputation}</div>
                    {stats.reputation < 50 && (
                      <Badge variant="secondary" className="bg-red-500/10 text-red-500 border-none px-2 uppercase tracking-wide text-[10px] font-bold">
                        Low Trust
                      </Badge>
                    )}
                 </div>
                 
                 <div className="h-2 w-full rounded-full bg-muted overflow-hidden relative mb-3 flex">
                    <div className="h-full bg-red-500" style={{ width: '34%' }}></div>
                 </div>
                 
                 <p className="text-xs text-muted-foreground">
                    Points earned through valid reports and community participation
                 </p>
              </CardContent>
           </Card>

           <Card className="shadow-sm border-border bg-card">
              <CardHeader className="p-5 pb-2">
                 <CardTitle className="text-sm font-semibold text-foreground">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="p-3">
                 <div className="flex flex-col gap-1">
                    <Link href="/dashboard/student/report" className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors group">
                       <div className="h-9 w-9 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
                          <Plus className="h-4 w-4" />
                       </div>
                       <div>
                          <p className="text-sm font-semibold text-foreground group-hover:text-blue-500 transition-colors">New Report</p>
                          <p className="text-xs text-muted-foreground">Submit a campus issue</p>
                       </div>
                    </Link>

                    <Link href="/dashboard/student/feed" className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors group">
                       <div className="h-9 w-9 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                          <Activity className="h-4 w-4" />
                       </div>
                       <div>
                          <p className="text-sm font-semibold text-foreground group-hover:text-emerald-500 transition-colors">Community Feed</p>
                          <p className="text-xs text-muted-foreground">View & validate reports</p>
                       </div>
                    </Link>

                    <Link href="/dashboard/student/leaderboard" className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors group">
                       <div className="h-9 w-9 rounded-full bg-yellow-500/10 text-yellow-500 flex items-center justify-center shrink-0">
                          <Trophy className="h-4 w-4" />
                       </div>
                       <div>
                          <p className="text-sm font-semibold text-foreground group-hover:text-yellow-500 transition-colors">Leaderboard</p>
                          <p className="text-xs text-muted-foreground">See your ranking</p>
                       </div>
                    </Link>
                 </div>
              </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}
