"use client";

import { useAuth } from "@/contexts/AuthContext";
import { CommunityReports, Leaderboard } from "@/components/shared";
import { BookOpen, CheckCircle2, Trophy, AlertTriangle, FileCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function FacultyDashboard() {
  const { user } = useAuth();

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
               <div className="text-3xl font-bold text-foreground">14</div>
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
               <div className="text-3xl font-bold text-foreground">10</div>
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
               <div className="text-3xl font-bold text-foreground">84</div>
               <div className="text-xs text-muted-foreground mt-1">Leading contributor</div>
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
               <div className="text-xs text-muted-foreground mt-1">Account in good standing</div>
             </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid: Reports & Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
         <div className="lg:col-span-2 bg-card border border-border rounded-xl p-6 shadow-sm overflow-hidden">
            <div className="flex items-center gap-3 mb-6">
               <h2 className="font-bold text-lg">Infrastructural Watchlist</h2>
            </div>
            <CommunityReports />
         </div>
         <div className="bg-card border border-border rounded-xl p-6 shadow-sm overflow-hidden h-fit">
            <div className="flex items-center gap-3 mb-6">
               <h2 className="font-bold text-lg">Campus Leaderboard</h2>
            </div>
            <Leaderboard />
         </div>
      </div>
    </div>
  );
}
