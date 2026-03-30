"use client";

import { useState, useEffect } from "react";
import { getUsers, subscribeToStore } from "@/lib/mock-data";
import { UserProfile } from "@/types/roles";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trophy, Medal, Award, Star, Zap, Sparkles, TrendingUp, Users, Crown, Shield } from "lucide-react";
import { cn } from "@/lib/utils";

export function Leaderboard() {
  const [timeframe, setTimeframe] = useState("month");
  const [users, setUsers] = useState<UserProfile[]>([]);

  const loadData = () => {
    setUsers(getUsers());
  };

  useEffect(() => {
    loadData();
    const unsubscribe = subscribeToStore(loadData);
    return () => unsubscribe();
  }, []);

  const eligibleUsers = users.filter(u => u.role === "student" || u.role === "hosteller");
  const rankedUsers = [...eligibleUsers].sort((a, b) => (b.trustPoints || 0) - (a.trustPoints || 0));
  const facultyUsers = users.filter(u => u.role === "faculty").sort((a, b) => (b.trustPoints || 0) - (a.trustPoints || 0));

  const getRankIcon = (index: number) => {
    switch (index) {
      case 0: return <Crown className="h-6 w-6 text-yellow-500 animate-bounce" />;
      case 1: return <Medal className="h-6 w-6 text-slate-300" />;
      case 2: return <Medal className="h-6 w-6 text-amber-600" />;
      default: return <div className="h-7 w-7 rounded-lg bg-muted/40 flex items-center justify-center text-[10px] font-black text-muted-foreground/60 border border-border/40 font-mono">{index + 1}</div>;
    }
  };

  const renderLeaderboard = (list: UserProfile[], roleLabel: string) => (
    <Card className="rounded-[40px] border-border/40 bg-card/60 backdrop-blur-xl shadow-2xl shadow-primary/5 overflow-hidden group">
      <CardHeader className="px-8 pt-10 border-b border-border/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
           <div className="space-y-1">
              <CardTitle className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-3">
                <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-xl sm:rounded-2xl bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                   <Award className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                {roleLabel} Hall of Fame
              </CardTitle>
              <CardDescription className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 hidden sm:block">
                Top contributors based on validated governance impact
              </CardDescription>
           </div>
           <div className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl bg-muted/20 border border-border/40 w-fit">
              <Users className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-primary/40" />
              <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-muted-foreground whitespace-nowrap">{list.length} Active</span>
           </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-border/20">
          {list.map((u, i) => (
            <div key={u.id} className="group/item relative flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 p-5 transition-all duration-300 hover:bg-primary/[0.02]">
              {/* Highlight for Top 3 */}
              {i < 3 && <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary" />}
              
              <div className="flex items-center gap-4 sm:w-auto">
                <div className="w-8 flex justify-center flex-shrink-0 transition-transform group-hover/item:scale-125 duration-500">
                   {getRankIcon(i)}
                </div>

                <div className="relative h-12 w-12 flex-shrink-0">
                   <div className={cn(
                     "absolute inset-0 rounded-2xl rotate-3 translate-x-1 translate-y-1 transition-transform group-hover/item:rotate-6",
                     i === 0 ? "bg-yellow-500/20" : i === 1 ? "bg-slate-300/20" : i === 2 ? "bg-amber-600/20" : "bg-primary/10"
                   )} />
                   <div className="relative h-12 w-12 rounded-2xl border border-border/50 bg-background flex items-center justify-center text-xl font-black text-foreground overflow-hidden group-hover/item:-translate-y-1 transition-transform duration-500">
                      <img src={`https://i.pravatar.cc/150?u=${u.id}`} className="h-full w-full object-cover grayscale opacity-80 group-hover/item:grayscale-0 group-hover/item:opacity-100 transition-all" />
                      <div className="absolute inset-0 flex items-center justify-center bg-background/40 backdrop-blur-sm group-hover/item:opacity-0 transition-opacity">
                         {u.name.charAt(0)}
                      </div>
                   </div>
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-black text-base sm:text-lg tracking-tight text-foreground group-hover/item:text-primary transition-colors truncate max-w-[180px] xl:max-w-[220px]">{u.name}</span>
                  {i === 0 && (
                     <Badge className="text-[8px] font-black uppercase tracking-widest px-2 py-0.5 bg-yellow-500/10 text-yellow-600 border border-yellow-500/20 rounded-md whitespace-nowrap hidden sm:inline-flex">
                        Alpha
                     </Badge>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5">
                   <div className="flex items-center gap-1 text-[9px] sm:text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest whitespace-nowrap">
                      <Zap className="h-3 w-3 text-primary/40 flex-shrink-0" /> {u.role}
                   </div>
                   {u.department && (
                     <div className="flex items-center gap-1 text-[9px] sm:text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest min-w-0">
                        <Shield className="h-3 w-3 text-primary/40 flex-shrink-0" /> <span className="truncate max-w-[100px] xl:max-w-none">{u.department}</span>
                     </div>
                   )}
                </div>
              </div>

              <div className="flex-shrink-0 text-left sm:text-right space-y-1 mt-2 sm:mt-0 bg-muted/10 sm:bg-transparent p-2 sm:p-0 rounded-lg sm:rounded-none">
                <div className="text-2xl sm:text-3xl font-black text-primary tracking-tighter tabular-nums flex items-baseline sm:justify-end gap-1">
                   {u.trustPoints}
                   <span className="text-[9px] font-black text-muted-foreground/40 tracking-widest uppercase">PTS</span>
                </div>
                 <div className="flex items-center sm:justify-end gap-1.5 mt-1 sm:mt-0">
                    <div className="h-1.5 w-full sm:w-16 bg-muted/40 rounded-full overflow-hidden border border-border/20">
                       <div className="h-full bg-primary" style={{ width: list[0] ? `${((u.trustPoints || 0) / (list[0].trustPoints || 1)) * 100}%` : '0%' }} />
                    </div>
                 </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-10 animate-fade-in max-w-6xl mx-auto">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 border-b border-border/40 pb-10">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 text-primary font-black text-[10px] uppercase tracking-widest bg-primary/5 px-4 py-1.5 rounded-full border border-primary/10">
             <Trophy className="h-3.5 w-3.5" /> High-Intensity Contributor Analytics
          </div>
          <h1 className="text-5xl font-black tracking-tighter text-foreground">Reputation Rankings</h1>
          <p className="text-muted-foreground font-medium max-w-xl text-lg opacity-80">
             The official governance leaderboard. High-trust participants gain expanded authority and prioritized incident processing.
          </p>
        </div>

        <Tabs value={timeframe} onValueChange={setTimeframe} className="w-full lg:w-auto">
          <TabsList className="h-14 bg-muted/20 p-1.5 rounded-[24px] border border-border/40 grid grid-cols-2">
            <TabsTrigger value="month" className="rounded-[18px] px-8 h-full data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-xl shadow-primary/20 text-xs font-black uppercase tracking-widest transition-all">
               Cycle Leader
            </TabsTrigger>
            <TabsTrigger value="allTime" className="rounded-[18px] px-8 h-full data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-xl shadow-primary/20 text-xs font-black uppercase tracking-widest transition-all">
               All-Time Elite
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="grid grid-cols-1 gap-12">
         {/* Top 3 Visual Podiums (Hidden on Mobile) */}
          <div className="hidden lg:grid grid-cols-3 gap-8 items-end px-12 pt-10">
            {/* Rank 2 */}
            {rankedUsers[1] && (
              <div className="space-y-4 text-center group">
                <div className="relative inline-block">
                  <div className="h-24 w-24 rounded-[32px] bg-slate-100 dark:bg-slate-800 border-2 border-slate-300 relative overflow-hidden group-hover:scale-105 transition-transform duration-500">
                    <img src={`https://i.pravatar.cc/150?u=${rankedUsers[1].id}`} className="h-full w-full object-cover grayscale opacity-70" />
                  </div>
                  <div className="absolute -bottom-3 -right-3 h-10 w-10 rounded-2xl bg-slate-300 flex items-center justify-center text-white border-4 border-background shadow-lg">
                    <Medal className="h-5 w-5" />
                  </div>
                </div>
                <div>
                  <p className="font-black text-foreground truncate">{rankedUsers[1].name}</p>
                  <p className="text-[10px] font-black uppercase tracking-widest text-primary">{rankedUsers[1].trustPoints || 0} PTS</p>
                </div>
              </div>
            )}

            {/* Rank 1 */}
            {rankedUsers[0] && (
              <div className="space-y-6 text-center group scale-110 -translate-y-8">
                <div className="relative inline-block">
                  <div className="absolute inset-0 bg-yellow-500/20 blur-2xl rounded-full scale-150 animate-pulse" />
                  <div className="h-32 w-32 rounded-[40px] bg-yellow-400/10 border-4 border-yellow-500 relative overflow-hidden group-hover:scale-105 transition-transform duration-500 shadow-2xl shadow-yellow-500/20">
                    <img src={`https://i.pravatar.cc/150?u=${rankedUsers[0].id}`} className="h-full w-full object-cover" />
                  </div>
                  <div className="absolute -bottom-4 -right-4 h-14 w-14 rounded-[20px] bg-yellow-500 flex items-center justify-center text-white border-4 border-background shadow-2xl">
                    <Crown className="h-7 w-7 animate-bounce" />
                  </div>
                </div>
                <div>
                  <p className="text-xl font-black text-foreground tracking-tight">{rankedUsers[0].name}</p>
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-600 bg-yellow-500/10 px-4 py-1.5 rounded-full inline-block mt-2">Elite Vanguard</p>
                  <p className="text-xs font-black text-primary mt-2">{rankedUsers[0].trustPoints || 0} REPUTATION_PTS</p>
                </div>
              </div>
            )}

            {/* Rank 3 */}
            {rankedUsers[2] && (
              <div className="space-y-4 text-center group">
                <div className="relative inline-block">
                  <div className="h-24 w-24 rounded-[32px] bg-amber-50/10 border-2 border-amber-600/50 relative overflow-hidden group-hover:scale-105 transition-transform duration-500">
                    <img src={`https://i.pravatar.cc/150?u=${rankedUsers[2].id}`} className="h-full w-full object-cover grayscale opacity-70" />
                  </div>
                  <div className="absolute -bottom-3 -right-3 h-10 w-10 rounded-2xl bg-amber-600 flex items-center justify-center text-white border-4 border-background shadow-lg">
                    <Medal className="h-5 w-5" />
                  </div>
                </div>
                <div>
                  <p className="font-black text-foreground truncate">{rankedUsers[2].name}</p>
                  <p className="text-[10px] font-black uppercase tracking-widest text-primary">{rankedUsers[2].trustPoints || 0} PTS</p>
                </div>
              </div>
            )}
          </div>

         {/* Detailed Lists */}
         <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {renderLeaderboard(rankedUsers, "Participatory")}
            {renderLeaderboard(facultyUsers, "Institutional")}
         </div>
      </div>

      <div className="py-12 border-t border-border/40 flex flex-col items-center">
         <div className="flex items-center gap-2 text-muted-foreground/30 animate-pulse">
            <Sparkles className="h-4 w-4" />
            <span className="text-[9px] font-black uppercase tracking-[0.5em]">Real-time Rankings Synchronized Across Governance Nodes</span>
         </div>
      </div>
    </div>
  );
}
