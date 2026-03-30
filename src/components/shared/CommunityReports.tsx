"use client";

import { useState, useEffect } from "react";
import { getIssues, voteIssue, supportIssue, Issue, IssueDomain, STATUS_LABELS, STATUS_COLORS, SEVERITY_COLORS, subscribeToStore } from "@/lib/mock-data";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Search, ThumbsUp, ThumbsDown, Users, MapPin, Clock, HandHelping, Sparkles, Zap, ShieldCheck, Filter } from "lucide-react";
import { cn } from "@/lib/utils";

interface CommunityReportsProps {
  showHostelTab?: boolean;
}

export function CommunityReports({ showHostelTab = false }: CommunityReportsProps) {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [, setTick] = useState(0);

  const refresh = () => setTick(t => t + 1);

  // Real-time synchronization via global store subscription
  useEffect(() => {
    const unsubscribe = subscribeToStore(refresh);
    return () => unsubscribe();
  }, []);

  const renderIssues = (domain: IssueDomain) => {
    let issues = getIssues({ domain });
    if (statusFilter !== "all") issues = issues.filter(i => i.status === statusFilter);
    if (search) issues = issues.filter(i => i.title.toLowerCase().includes(search.toLowerCase()));

    if (issues.length === 0) {
      return (
        <div className="py-8 px-6 rounded-2xl border border-dashed border-border/60 bg-muted/5 flex flex-col items-center text-center animate-fade-in">
           <div className="w-12 h-12 rounded-xl bg-primary/5 flex items-center justify-center mb-3">
              <Users className="h-6 w-6 text-primary/40" />
           </div>
           <h3 className="text-base font-semibold tracking-tight text-foreground">No Active Reports</h3>
           <p className="text-muted-foreground text-xs max-w-xs mt-1.5 font-medium">The community stream for {domain} is currently clear. Higher institutional stability detected.</p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in-up">
        {issues.map((issue, idx) => (
          <div 
            key={issue.id} 
            className="group relative bg-card/40 backdrop-blur-xl border border-border/50 rounded-[28px] p-6 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 hover:-translate-y-1 overflow-hidden"
            style={{ animationDelay: `${idx * 0.1}s` }}
          >
            {/* Glossy Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
            
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Badge className={cn("text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border-none shadow-sm", STATUS_COLORS[issue.status])}>
                    {STATUS_LABELS[issue.status]}
                  </Badge>
                  <Badge variant="outline" className={cn("text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-background/50", SEVERITY_COLORS[issue.severity])}>
                    {issue.severity}
                  </Badge>
                </div>
                <div className="flex -space-x-2">
                   {[1,2,3].map(i => (
                     <div key={i} className="h-6 w-6 rounded-full border-2 border-background bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <img src={`https://i.pravatar.cc/100?u=${issue.id}${i}`} className="h-full w-full object-cover grayscale" />
                     </div>
                   ))}
                   <div className="h-6 w-6 rounded-full border-2 border-background bg-primary/10 flex items-center justify-center text-[8px] font-black text-primary">
                     +{issue.supports}
                   </div>
                </div>
              </div>

              <h3 className="font-black text-lg text-foreground tracking-tight mb-2 group-hover:text-primary transition-colors line-clamp-1">{issue.title}</h3>
              <p className="text-xs text-muted-foreground font-medium leading-relaxed line-clamp-2 mb-4 h-8">{issue.description}</p>
              
              <div className="grid grid-cols-2 gap-3 mb-5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                <div className="flex items-center gap-2 bg-muted/30 px-3 py-2 rounded-xl">
                  <MapPin className="h-3 w-3 text-primary" />
                  <span className="truncate">{issue.building} ({issue.floor})</span>
                </div>
                <div className="flex items-center gap-2 bg-muted/30 px-3 py-2 rounded-xl">
                  <Clock className="h-3 w-3 text-primary" />
                  <span>{new Date(issue.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-border/40">
                <div className="flex bg-muted/20 rounded-2xl p-1 gap-1">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className={cn(
                      "h-9 px-3 rounded-xl transition-all duration-300",
                      issue.userVotes?.[user?.id || ""] === "upvote" 
                        ? "bg-success/20 text-success shadow-sm" 
                        : "hover:bg-white dark:hover:bg-slate-800"
                    )}
                    onClick={() => { if (user) { voteIssue(issue.id, "upvote", user.id); refresh(); } }}
                  >
                    <ThumbsUp className={cn("h-3.5 w-3.5 mr-1.5", issue.userVotes?.[user?.id || ""] === "upvote" ? "fill-success" : "text-success")} />
                    <span className="text-xs font-black">{issue.upvotes}</span>
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className={cn(
                      "h-9 px-3 rounded-xl transition-all duration-300",
                      issue.userVotes?.[user?.id || ""] === "downvote" 
                        ? "bg-destructive/20 text-destructive shadow-sm" 
                        : "hover:bg-white dark:hover:bg-slate-800"
                    )}
                    onClick={() => { if (user) { voteIssue(issue.id, "downvote", user.id); refresh(); } }}
                  >
                    <ThumbsDown className={cn("h-3.5 w-3.5 mr-1.5", issue.userVotes?.[user?.id || ""] === "downvote" ? "fill-destructive" : "text-destructive")} />
                    <span className="text-xs font-black">{issue.downvotes}</span>
                  </Button>
                </div>
                
                <Button 
                  variant={issue.userSupports?.[user?.id || ""] ? "secondary" : "default"}
                  size="sm" 
                  disabled={issue.userSupports?.[user?.id || ""]}
                  className={cn(
                    "h-11 flex-1 rounded-2xl font-black text-xs transition-all",
                    issue.userSupports?.[user?.id || ""] 
                      ? "bg-primary/10 text-primary opacity-80 cursor-default" 
                      : "bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/10 hover:scale-[1.02]"
                  )}
                  onClick={() => { 
                    if (!user) return;
                    if (issue.reporterId === user.id) {
                      toast.error("Self-Endorsement Restricted", { description: "Institutional protocols prevent endorsing your own report." });
                      return;
                    }
                    supportIssue(issue.id, user.id); 
                    toast.success("Endorsement Recorded"); 
                    refresh(); 
                  }}
                >
                  <ShieldCheck className="h-3.5 w-3.5 mr-2" /> 
                  {issue.userSupports?.[user?.id || ""] ? "Entity Supported" : "Support Entity"}
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const isHostellerOrWarden = user?.role === "hosteller" || user?.role === "warden" || user?.role === "admin" || user?.role === "developer";
  
  return (
    <div className="space-y-4 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-4">
        
        <div className="flex flex-col flex-1 gap-3 w-full">
          <div className="relative group flex-1 w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Search protocol stream..." 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              className="h-10 pl-9 rounded-lg bg-muted/30 border-none transition-all focus:ring-primary/20 text-sm" 
            />
          </div>
        </div>
        <div className="w-full sm:w-auto">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-[160px] h-10 rounded-lg bg-muted/30 border-none focus:ring-primary/20 font-semibold text-xs tracking-wide">
               <div className="flex items-center gap-2">
                 <Filter className="h-3.5 w-3.5 text-primary" />
                 <SelectValue placeholder="Status Filter" />
               </div>
            </SelectTrigger>
            <SelectContent className="rounded-lg">
              <SelectItem value="all" className="text-xs font-semibold">All Statuses</SelectItem>
              {Object.entries(STATUS_LABELS).map(([k, v]) => (
                <SelectItem key={k} value={k} className="text-xs font-semibold">{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {(showHostelTab || isHostellerOrWarden) ? (
        <Tabs defaultValue={user?.role === "hosteller" || user?.role === "warden" ? "hostel" : "campus"} className="w-full">
          <TabsList className="h-14 bg-muted/20 p-1.5 rounded-[24px] border border-border/40 inline-flex mb-8">
            <TabsTrigger value="campus" className="rounded-[18px] px-8 h-full data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-xl shadow-primary/20 text-xs font-black uppercase tracking-widest transition-all">
               Institutional Node
            </TabsTrigger>
            <TabsTrigger value="hostel" className="rounded-[18px] px-8 h-full data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-xl shadow-primary/20 text-xs font-black uppercase tracking-widest transition-all">
               Residential Hub
            </TabsTrigger>
          </TabsList>
          <TabsContent value="campus" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {renderIssues("campus")}
          </TabsContent>
          <TabsContent value="hostel" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {renderIssues("hostel")}
          </TabsContent>
        </Tabs>
      ) : (
        <div className="space-y-6">
           <div className="flex items-center gap-2 mb-6">
              <Zap className="h-4 w-4 text-primary animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Priority Environment Stream</span>
           </div>
           {renderIssues("campus")}
        </div>
      )}
    </div>
  );
}
