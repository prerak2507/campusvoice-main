"use client";

import { useState, useEffect } from "react";
import { getIssues, getUsers, updateIssueStatus, Issue, UserProfile, STATUS_LABELS, STATUS_COLORS, SEVERITY_COLORS, subscribeToStore, addNotification } from "@/lib/mock-data";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { UserCheck, Send, MapPin, Clock, ShieldAlert, Users, Filter, Search, CheckSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/EmptyState";

export function WardenAssignStaff() {
  const { user } = useAuth();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [staff, setStaff] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    // Warden only assigns hostel issues that are pending (submitted or community_supported)
    const pendingIssues = getIssues({ domain: "hostel" }).filter(
      i => i.status === "submitted" || i.status === "community_supported" || i.status === "ai_validated"
    );
    const staffMembers = getUsers({ role: "staff" });
    
    setIssues(pendingIssues);
    setStaff(staffMembers);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
    // Real-time synchronization via global store subscription
    const unsubscribe = subscribeToStore(loadData);
    return () => unsubscribe();
  }, []);

  const handleAssign = (issueId: string, staffId: string) => {
    const staffMember = staff.find(s => s.id === staffId);
    if (!staffMember) return;

    const issue = issues.find(i => i.id === issueId);

    updateIssueStatus(issueId, "assigned", staffId, staffMember.name);
    
    // Create direct private notification to that specific staff member
    addNotification({
      id: `notif-${Date.now()}`,
      title: "New Hosteller Task Allocation",
      message: `Warden has assigned residential issue "${issue?.title || 'Maintenance Task'}" to your terminal. Committing duty commencement protocols.`,
      type: "alert",
      targetUserId: staffId,
      timestamp: new Date().toISOString(),
      read: false
    });

    toast.success("Task Assigned", { 
      description: `Assigned to ${staffMember.name} successfully.` 
    });
    
    // Optimistic update
    setIssues(prev => prev.filter(i => i.id !== issueId));
  };

  if (loading) return <div className="p-8 text-center uppercase font-black tracking-widest animate-pulse">Initializing Command Protocol...</div>;

  return (
    <div className="w-full">      <div className="grid grid-cols-1 gap-6">
        {issues.length === 0 ? (
          <div className="py-6 px-6 rounded-2xl border border-dashed border-border/60 bg-muted/5 flex flex-col items-center text-center">
            <EmptyState 
              icon={CheckSquare} 
              title="Operational Equilibrium" 
              description="No community-validated issues currently awaiting staff allocation." 
            />
          </div>
        ) : (
          issues.map((issue) => (
            <Card key={issue.id} className="group relative bg-card/40 backdrop-blur-xl border border-border/50 rounded-[32px] p-6 overflow-hidden transition-all duration-500 hover:shadow-2xl hover:shadow-primary/5">
              <div className="flex flex-col lg:flex-row lg:items-center gap-8">
                {/* Issue Info */}
                <div className="flex-1 space-y-4">
                  <div className="flex items-center gap-3">
                    <Badge className={cn("text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border-none shadow-sm", STATUS_COLORS[issue.status])}>
                      {STATUS_LABELS[issue.status]}
                    </Badge>
                    <Badge variant="outline" className={cn("text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full", SEVERITY_COLORS[issue.severity])}>
                      {issue.severity}
                    </Badge>
                  </div>
                  
                  <div>
                    <h3 className="text-2xl font-black tracking-tight text-foreground group-hover:text-primary transition-colors">{issue.title}</h3>
                    <p className="text-sm text-muted-foreground font-medium mt-1 line-clamp-2">{issue.description}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-6 text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-primary" />
                      <span>{issue.building} ({issue.floor})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-primary" />
                      <span>{new Date(issue.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* Assignment Control */}
                <div className="lg:w-[320px] bg-muted/20 p-6 rounded-[24px] border border-border/40 space-y-4">
                  <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                    <UserCheck className="h-3 w-3" /> Select Deployment Staff
                  </div>
                  
                  <Select onValueChange={(staffId) => handleAssign(issue.id, staffId)}>
                    <SelectTrigger className="h-12 rounded-xl bg-background/50 border-border/50 focus:ring-primary/20 font-bold">
                      <SelectValue placeholder="Available Personnel" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {staff.map(s => (
                        <SelectItem key={s.id} value={s.id} className="font-medium">
                          {s.name} ({s.assignedArea?.split(',')[0] || "General"})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  <div className="text-[9px] font-medium text-muted-foreground/60 italic">
                    * Assignment will trigger immediate notification to staff terminal.
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
