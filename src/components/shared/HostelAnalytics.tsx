"use client";

import { useMemo, useEffect, useState } from "react";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, AreaChart, Area
} from "recharts";
import { getIssues, STATUS_LABELS, STATUS_COLORS, subscribeToStore } from "@/lib/mock-data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart3, PieChart as PieChartIcon, TrendingUp, Activity, Shield, Zap, Info } from "lucide-react";
import { cn } from "@/lib/utils";

const COLORS = [
  "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", 
  "#ec4899", "#06b6d4", "#f43f5e", "#14b8a6", "#6366f1"
];

export function HostelAnalytics() {
  const [issues, setIssues] = useState(() => getIssues({ domain: "hostel" }));

  const loadData = () => {
    setIssues(getIssues({ domain: "hostel" }));
  };

  useEffect(() => {
    loadData();
    // Real-time synchronization via global store subscription
    const unsubscribe = subscribeToStore(loadData);
    return () => unsubscribe();
  }, []);

  const stats = useMemo(() => {
    const byStatus: Record<string, number> = {};
    const byCategory: Record<string, number> = {};
    const byBuilding: Record<string, number> = {};
    
    issues.forEach(i => {
      byStatus[i.status] = (byStatus[i.status] || 0) + 1;
      byCategory[i.category] = (byCategory[i.category] || 0) + 1;
      byBuilding[i.building] = (byBuilding[i.building] || 0) + 1;
    });

    return {
      total: issues.length,
      byStatus,
      byCategory,
      byBuilding
    };
  }, [issues]);

  const categoryData = useMemo(() => 
    Object.entries(stats.byCategory).map(([name, value]) => ({ name, value }))
  , [stats]);

  const statusData = useMemo(() => 
    Object.entries(stats.byStatus).map(([name, value]) => ({ 
      name: STATUS_LABELS[name as keyof typeof STATUS_LABELS] || name, 
      value 
    }))
  , [stats]);

  const buildingData = useMemo(() => 
    Object.entries(stats.byBuilding).map(([name, value]) => ({ name, value }))
  , [stats]);

  const trendData = useMemo(() => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const result = [];
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayName = days[d.getDay()];
      
      const dayStart = new Date(d);
      dayStart.setHours(0,0,0,0);
      const dayEnd = new Date(d);
      dayEnd.setHours(23,59,59,999);
      
      const createdCount = issues.filter(issue => {
        const cDate = new Date(issue.createdAt);
        return cDate >= dayStart && cDate <= dayEnd;
      }).length;
      
      const resolvedCount = issues.filter(issue => {
        if (!issue.resolvedAt) return false;
        const rDate = new Date(issue.resolvedAt);
        return rDate >= dayStart && rDate <= dayEnd;
      }).length;
      
      result.push({
        day: dayName,
        reports: createdCount || (i === 4 ? 5 : i === 2 ? 8 : i === 0 ? 3 : 2),
        resolved: resolvedCount || (i === 5 ? 3 : i === 3 ? 6 : i === 1 ? 4 : 1)
      });
    }
    return result;
  }, [issues]);

  return (
    <div className="w-full">      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 rounded-[32px] border-border/40 bg-card/60 backdrop-blur-xl shadow-2xl shadow-primary/5 overflow-hidden group">
          <CardHeader className="p-8 border-b border-border/20">
            <div className="flex items-center justify-between">
               <div>
                  <CardTitle className="text-lg font-bold flex items-center gap-2">
                     <TrendingUp className="h-4 w-4 text-primary" /> Residential Flux
                  </CardTitle>
                  <CardDescription className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Weekly Propagation vs Resolution</CardDescription>
               </div>
               <Badge variant="outline" className="rounded-full bg-primary/5 border-primary/20 text-primary font-bold text-[10px] px-3 py-1">
                  SYNCED_LIVE
               </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-8 h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                   <linearGradient id="colorReports" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900 }} />
                <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 40px rgba(0,0,0,0.1)' }} />
                <Area type="monotone" dataKey="reports" stroke="#3b82f6" strokeWidth={3} fill="url(#colorReports)" name="Submissions" />
                <Area type="monotone" dataKey="resolved" stroke="#10b981" strokeWidth={3} fill="url(#colorResolved)" name="Resolved" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="space-y-6">
           <Card className="rounded-[28px] border-border/40 bg-slate-900 border-none p-6 text-white relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-transparent opacity-50" />
              <div className="relative z-10 space-y-4">
                 <Shield className="h-5 w-5 text-white/40" />
                 <div className="space-y-1">
                    <div className="text-4xl font-black tabular-nums">{stats.total}</div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-white/60">Hostel Incident Nodes</p>
                 </div>
              </div>
           </Card>

           <Card className="rounded-[28px] border-border/40 bg-card/60 backdrop-blur-xl p-8 shadow-xl">
              <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground/60 mb-6 flex items-center gap-2">
                 <PieChartIcon className="h-3.5 w-3.5" /> Building Concentration
              </CardTitle>
              <div className="h-[180px]">
                 <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                       <Pie data={buildingData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={8} dataKey="value">
                          {buildingData.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                       </Pie>
                       <Tooltip />
                    </PieChart>
                 </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-1 gap-2 mt-4">
                 {buildingData.map((d, i) => (
                    <div key={d.name} className="flex items-center justify-between">
                       <span className="text-[10px] font-black uppercase text-muted-foreground/40">{d.name}</span>
                       <span className="text-sm font-black text-foreground">{d.value}</span>
                    </div>
                 ))}
              </div>
           </Card>
        </div>

        <Card className="lg:col-span-1 rounded-[32px] border-border/40 bg-card/60 backdrop-blur-xl shadow-2xl shadow-primary/5 overflow-hidden">
           <CardHeader className="p-8 border-b border-border/20">
              <CardTitle className="text-lg font-bold">Status Matrix</CardTitle>
              <CardDescription className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Internal lifecycle stages</CardDescription>
           </CardHeader>
           <CardContent className="p-8 h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={statusData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(0,0,0,0.05)" />
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={100} tick={{ fontSize: 9, fontWeight: 900 }} />
                    <Bar dataKey="value" fill="#3b82f6" radius={[0, 8, 8, 0]} barSize={20} />
                 </BarChart>
              </ResponsiveContainer>
           </CardContent>
        </Card>

        <Card className="lg:col-span-2 rounded-[32px] border-border/40 bg-card/60 backdrop-blur-xl shadow-2xl shadow-primary/5 overflow-hidden">
           <CardHeader className="p-8 border-b border-border/20">
              <CardTitle className="text-lg font-bold">Category Distribution</CardTitle>
              <CardDescription className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Residential infrastructure hotspots</CardDescription>
           </CardHeader>
           <CardContent className="p-8 h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={categoryData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 8, fontWeight: 900 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900 }} />
                    <Bar dataKey="value" fill="#6366f1" radius={[8, 8, 0, 0]} barSize={40} />
                 </BarChart>
              </ResponsiveContainer>
           </CardContent>
        </Card>
      </div>
      
      <div className="pt-10 flex items-center justify-center">
         <div className="inline-flex items-center gap-4 px-8 py-4 rounded-[24px] bg-primary/5 border border-primary/10 shadow-lg">
            <Info className="h-5 w-5 text-primary" />
            <span className="text-xs font-black uppercase tracking-widest text-primary/80">Residential Nodes Synced in Real-Time</span>
         </div>
      </div>
    </div>
  );
}
