"use client";

import { useState, useEffect } from "react";
import { getIssues, deleteIssue, Issue, STATUS_LABELS, STATUS_COLORS, SEVERITY_COLORS, IssueDomain, IssueStatus, subscribeToStore } from "@/lib/mock-data";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState } from "@/components/EmptyState";
import { Search, FileText, Clock, MapPin, ThumbsUp, ThumbsDown, Users, Sparkles, Filter, ChevronRight, AlertCircle, History, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface MyReportsListProps {
  userId: string;
  showDomainFilter?: boolean;
}

export function MyReportsList({ userId, showDomainFilter }: MyReportsListProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [domainFilter, setDomainFilter] = useState<string>("all");
  const [issues, setIssues] = useState<Issue[]>([]);

  const loadIssues = () => {
    let result = getIssues({ reporterId: userId });
    if (statusFilter !== "all") result = result.filter(i => i.status === statusFilter);
    if (domainFilter !== "all") result = result.filter(i => i.domain === domainFilter);
    if (search) result = result.filter(i => i.title.toLowerCase().includes(search.toLowerCase()) || i.description.toLowerCase().includes(search.toLowerCase()));
    setIssues(result);
  };

  useEffect(() => {
    loadIssues();
    const unsubscribe = subscribeToStore(loadIssues);
    return () => unsubscribe();
  }, [userId, search, statusFilter, domainFilter]);

  return (
    <div className="space-y-10 animate-fade-in max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border/40 pb-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-primary font-black text-[10px] uppercase tracking-widest bg-primary/5 px-3 py-1 rounded-full border border-primary/10">
             <History className="h-3 w-3" /> Personal Incident Ledger
          </div>
          <h1 className="text-4xl font-black tracking-tight text-foreground">My Activity Stream</h1>
          <p className="text-muted-foreground font-medium max-w-lg">
            Track the status, validation, and resolution progress of your institutional submissions.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 min-w-[320px]">
          <div className="relative group flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Filter ledger..." 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              className="h-12 pl-11 rounded-2xl bg-muted/30 border-none transition-all focus:ring-primary/20 font-medium" 
            />
          </div>

          <Select value={domainFilter} onValueChange={setDomainFilter}>
            <SelectTrigger className="w-[140px] h-12 rounded-2xl bg-muted/30 border-none focus:ring-primary/20 font-black text-[10px] uppercase tracking-[0.2em]">
               <MapPin className="h-3.5 w-3.5 text-primary" />
               <SelectValue placeholder="DOMAIN" />
            </SelectTrigger>
            <SelectContent className="rounded-[20px]">
              <SelectItem value="all" className="text-[10px] font-black uppercase tracking-widest font-mono">ALL_DOMAINS</SelectItem>
              <SelectItem value="campus" className="text-[10px] font-black uppercase tracking-widest font-mono">CAMPUS</SelectItem>
              <SelectItem value="hostel" className="text-[10px] font-black uppercase tracking-widest font-mono">HOSTEL</SelectItem>
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[160px] h-12 rounded-2xl bg-muted/30 border-none focus:ring-primary/20 font-black text-[10px] uppercase tracking-[0.2em]">
               <Filter className="h-3.5 w-3.5 text-primary" />
               <SelectValue placeholder="STATUS" />
            </SelectTrigger>
            <SelectContent className="rounded-[20px]">
              <SelectItem value="all" className="text-[10px] font-black uppercase tracking-widest font-mono">ALL_NODES</SelectItem>
              {Object.entries(STATUS_LABELS).map(([k, v]) => (
                <SelectItem key={k} value={k} className="text-[10px] font-black uppercase tracking-widest font-mono">{v.split(' ').join('_')}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {issues.length === 0 ? (
        <div className="py-24 px-6 rounded-[40px] border border-dashed border-border/60 bg-muted/5 flex flex-col items-center text-center animate-fade-in">
           <div className="w-20 h-20 rounded-[32px] bg-muted/20 flex items-center justify-center mb-6">
              <FileText className="h-10 w-10 text-muted-foreground/30" />
           </div>
           <h3 className="text-2xl font-black tracking-tight text-foreground">Ledger is Empty</h3>
           <p className="text-muted-foreground text-sm max-w-xs mt-2 font-medium">You haven't initiated any reports yet. Your contributions to campus governance will appear here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 animate-fade-in-up">
          {issues.map(issue => (
            <IssueCard 
              key={issue.id} 
              issue={issue} 
              showReporter={false} 
              actions={
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => {
                    if (window.confirm("Are you sure you want to retract this report from the institutional ledger?")) {
                      deleteIssue(issue.id);
                      toast.success("Report Retracted", { description: "The incident has been removed from the governance stream." });
                      loadIssues();
                    }
                  }}
                  className="h-10 rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive font-bold px-4 group"
                >
                  <Trash2 className="h-4 w-4 mr-2 transition-transform group-hover:scale-110" />
                  Retract Report
                </Button>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

import { Button } from "@/components/ui/button";

export function IssueCard({ issue, showReporter = false, actions }: { issue: Issue; showReporter?: boolean; actions?: React.ReactNode }) {
  return (
    <div className="group relative bg-card/40 backdrop-blur-xl border border-border/50 rounded-[32px] p-6 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 hover:-translate-y-0.5 overflow-hidden">
      {/* Dynamic Background Shine */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/[0.02] to-primary/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 pointer-events-none" />
      
      <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-6">
        {/* Visual Preview */}
        {issue.imageUrl && issue.imageUrl !== "/placeholder-issue.jpg" ? (
          <div className="relative w-full md:w-32 h-32 rounded-2xl overflow-hidden flex-shrink-0 shadow-lg border border-border/50">
             <img src={issue.imageUrl} alt="" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 scale-110 group-hover:scale-100" />
             <div className="absolute top-2 left-2">
                <Badge className={cn("text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md border-none", SEVERITY_COLORS[issue.severity])}>
                  {issue.severity}
                </Badge>
             </div>
          </div>
        ) : (
          <div className="w-full md:w-32 h-32 rounded-2xl bg-muted/30 flex items-center justify-center flex-shrink-0 border border-border/50">
             <AlertCircle className="h-8 w-8 text-muted-foreground/20" />
          </div>
        )}

        <div className="flex-1 min-w-0 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className={cn("text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border-none shadow-sm", STATUS_COLORS[issue.status])}>
              {STATUS_LABELS[issue.status]}
            </Badge>
            <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-background/50 border-border/50">
              {issue.domain} Node
            </Badge>
            <span className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-widest ml-auto font-mono">
              REF: {issue.id.substring(0, 8)}
            </span>
          </div>

          <div>
            <h3 className="font-black text-xl text-foreground tracking-tight group-hover:text-primary transition-colors truncate">{issue.title}</h3>
            <p className="text-sm text-muted-foreground font-medium line-clamp-1 mt-1">{issue.description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest">
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-primary/40" />
              <span>{issue.building} ({issue.floor})</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 text-primary/40" />
              <span>{new Date(issue.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center gap-3 ml-auto px-4 py-1.5 rounded-full bg-muted/20">
               <div className="flex items-center gap-1.5"><ThumbsUp className="h-3 w-3" /> {issue.upvotes}</div>
               <div className="flex items-center gap-1.5"><Users className="h-3 w-3" /> {issue.supports}</div>
            </div>
          </div>
        </div>

        <div className="hidden md:flex items-center justify-center p-2 rounded-2xl border border-transparent group-hover:border-primary/20 group-hover:bg-primary/5 transition-all self-center">
            <ChevronRight className="h-6 w-6 text-muted-foreground group-hover:text-primary transition-colors" />
        </div>
      </div>
      
      {actions && (
        <div className="mt-6 pt-6 border-t border-border/40 flex flex-wrap items-center gap-3">
          {actions}
        </div>
      )}
    </div>
  );
}
