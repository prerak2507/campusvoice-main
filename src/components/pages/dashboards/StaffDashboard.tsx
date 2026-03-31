"use client";

import { useAuth } from "@/contexts/AuthContext";
import { CommunityReports, Notifications } from "@/components/shared";
import { Clock, CheckSquare, Wrench, Calendar, ListTodo, AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";
import { getIssues, getNotifications, subscribeToStore } from "@/lib/mock-data";
import { toast } from "sonner";

export default function StaffDashboard() {
  const { user } = useAuth();
  const [counts, setCounts] = useState({ assigned: 0, completed: 0 });

  const loadData = () => {
    if (!user) return;
    const all = getIssues();
    const myAssigned = all.filter(i => i.assignedStaffId === user.id);
    setCounts({
      assigned: myAssigned.filter(i => i.status !== "resolved").length,
      completed: myAssigned.filter(i => i.status === "resolved").length
    });

    // Check for new escalations and notify
    const unreadAlerts = getNotifications(user.role).filter(n => !n.read && n.type === "alert");
    if (unreadAlerts.length > 0) {
       toast.error("Critical Task Escalation", {
         description: `You have ${unreadAlerts.length} new high-priority assignments!`,
         icon: <AlertCircle className="h-4 w-4" />,
         duration: 8000
       });
    }
  };

  useEffect(() => {
    loadData();
    const unsubscribe = subscribeToStore(loadData);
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
          <p className="text-sm text-muted-foreground mt-1">Here's your maintenance work schedule</p>
        </div>
        <div className="flex gap-2">
           <Button variant="outline" className="text-xs font-bold uppercase tracking-wider h-10 px-6 rounded-lg border-border/60">
              <Calendar className="h-4 w-4 mr-2 text-primary" /> View Full Schedule
           </Button>
        </div>
      </div>

      {/* Stats Cluster */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-sm border-border bg-card">
          <CardContent className="p-5 flex flex-col justify-between h-full">
             <div className="flex justify-between items-start mb-2">
               <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Assigned Tasks</span>
               <div className="p-2 rounded-md bg-blue-500/10 text-blue-500">
                 <ListTodo className="h-4 w-4" />
               </div>
             </div>
             <div>
               <div className="text-3xl font-bold text-foreground">{counts.assigned}</div>
               <div className="text-xs text-muted-foreground mt-1">Pending resolution</div>
             </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border bg-card">
          <CardContent className="p-5 flex flex-col justify-between h-full">
             <div className="flex justify-between items-start mb-2">
               <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Completed Today</span>
               <div className="p-2 rounded-md bg-emerald-500/10 text-emerald-500">
                 <CheckSquare className="h-4 w-4" />
               </div>
             </div>
             <div>
               <div className="text-3xl font-bold text-foreground">{counts.completed}</div>
               <div className="text-xs text-muted-foreground mt-1">Tasks resolved</div>
             </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border bg-card">
          <CardContent className="p-5 flex flex-col justify-between h-full">
             <div className="flex justify-between items-start mb-2">
               <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">SLA Status</span>
               <div className="p-2 rounded-md bg-purple-500/10 text-purple-500">
                 <Clock className="h-4 w-4" />
               </div>
             </div>
             <div>
               <div className="text-3xl font-bold text-foreground">98%</div>
               <div className="text-xs text-muted-foreground mt-1">On-time delivery</div>
             </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border bg-card">
          <CardContent className="p-5 flex flex-col justify-between h-full">
             <div className="flex justify-between items-start mb-2">
               <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Hours Logged</span>
               <div className="p-2 rounded-md bg-orange-500/10 text-orange-500">
                 <Wrench className="h-4 w-4" />
               </div>
             </div>
             <div>
               <div className="text-3xl font-bold text-foreground">32</div>
               <div className="text-xs text-muted-foreground mt-1">This week</div>
             </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid: Work & Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
         <div className="lg:col-span-2 bg-card border border-border rounded-xl p-6 shadow-sm overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
               <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10 text-primary">
                    <ListTodo className="h-5 w-5" />
                  </div>
                  <h2 className="font-bold text-lg">My Active Work Queue</h2>
               </div>
               <Badge variant="outline" className="text-[10px] uppercase font-bold tracking-widest px-3 py-1 bg-muted/30">
                  Dispatcher Priority
               </Badge>
            </div>
            {user && (
               <CommunityReports filterByStaffId={user.id} onlyAssigned={true} />
            )}
         </div>
         <div className="bg-card border border-border rounded-xl p-6 shadow-sm overflow-hidden h-fit">
            <div className="flex items-center gap-3 mb-6">
               <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
                 <AlertCircle className="h-5 w-5" />
               </div>
               <h2 className="font-bold text-lg">Priority Notifications</h2>
            </div>
            <Notifications />
         </div>
      </div>
    </div>
  );
}
