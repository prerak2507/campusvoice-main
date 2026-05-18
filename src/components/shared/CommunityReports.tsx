"use client";

import { useState, useEffect } from "react";
import { getIssues, voteIssue, supportIssue, escalateIssue, resolveIssue, updateIssueStatus, getUsers, Issue, IssueDomain, STATUS_LABELS, STATUS_COLORS, SEVERITY_COLORS, subscribeToStore, isFeatureEnabled } from "@/lib/mock-data";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { Search, ThumbsUp, ThumbsDown, Users, MapPin, Clock, ShieldCheck, Filter, ArrowUpRight, Camera, CheckCircle2, Play, Info, X, Zap, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { verifyResolutionWithGemini } from "@/lib/vision";

interface CommunityReportsProps {
  showHostelTab?: boolean;
  filterByStaffId?: string;
  onlyAssigned?: boolean;
  restrictToDomain?: IssueDomain;
}

const compressImage = (base64Str: string): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const MAX_WIDTH = 400;
      const MAX_HEIGHT = 300;
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > MAX_WIDTH) {
          height = Math.round((height * MAX_WIDTH) / width);
          width = MAX_WIDTH;
        }
      } else {
        if (height > MAX_HEIGHT) {
          width = Math.round((width * MAX_HEIGHT) / height);
          height = MAX_HEIGHT;
        }
      }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.6));
      } else {
        resolve(base64Str);
      }
    };
    img.onerror = () => resolve(base64Str);
  });
};

export function CommunityReports({ 
  showHostelTab = false, 
  filterByStaffId, 
  onlyAssigned = false,
  restrictToDomain
}: CommunityReportsProps) {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [resolutionImg, setResolutionImg] = useState<string>("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [startingTaskId, setStartingTaskId] = useState<string | null>(null);
  const [checklist, setChecklist] = useState<Record<string, boolean>>({
    gear: false,
    tools: false,
    geofence: false
  });
  const [estTime, setEstTime] = useState("1 hour");
  const [, setTick] = useState(0);

  const refresh = () => setTick(t => t + 1);

  // Real-time synchronization
  useEffect(() => {
    const unsubscribe = subscribeToStore(refresh);
    return () => unsubscribe();
  }, []);

  const handleResolve = async (issueId: string) => {
    if (!resolutionImg) {
      toast.error("Evidence Required", { description: "You must provide a clear image of the resolved anomaly." });
      return;
    }
    
    const issue = getIssues().find(i => i.id === issueId);
    if (!issue) return;
    
    setIsVerifying(true);
    const toastId = toast.loading("Institutional AI verifying resolution proof...");
    
    try {
      const result = await verifyResolutionWithGemini(issue.imageUrl, resolutionImg, issue.title);
      
      if (!result.success) {
        toast.error("Resolution Verification Failed", {
          id: toastId,
          description: result.explanation || "AI detected that the issue is still unresolved or the proof is invalid."
        });
        setResolutionImg("");
        setIsVerifying(false);
        return;
      }
      
      resolveIssue(issueId, resolutionImg, user?.id, user?.name);
      toast.success("AI RESOLUTION VERIFIED!", {
        id: toastId,
        description: `Visual inspection score: ${result.confidence}%. ${result.explanation}`
      });
      setResolvingId(null);
      setResolutionImg("");
      refresh();
    } catch (e: any) {
      toast.error(e.message || "Visual verification pipeline error.", { id: toastId });
      setResolutionImg("");
    } finally {
      setIsVerifying(false);
    }
  };

  const renderIssues = (domain: IssueDomain) => {
    let issues = getIssues({ domain });
    if (statusFilter !== "all") {
      issues = issues.filter(i => i.status === statusFilter);
    } else {
      issues = issues.filter(i => i.status !== "resolved" && i.status !== "closed");
    }
    if (search) issues = issues.filter(i => i.title.toLowerCase().includes(search.toLowerCase()));
    
    if (onlyAssigned && filterByStaffId) {
       issues = issues.filter(i => i.assignedStaffId === filterByStaffId);
    } else if (onlyAssigned) {
       issues = issues.filter(i => i.status === "assigned" || i.status === "in_progress");
    }

    if (issues.length === 0) {
      return (
        <div className="py-8 px-6 rounded-2xl border border-dashed border-border/60 bg-muted/5 flex flex-col items-center text-center">
           <div className="w-12 h-12 rounded-xl bg-primary/5 flex items-center justify-center mb-3">
              <Users className="h-6 w-6 text-primary/40" />
           </div>
           <h3 className="text-base font-semibold tracking-tight text-foreground">No Active Reports</h3>
           <p className="text-muted-foreground text-xs max-w-xs mt-1.5 font-medium">The community stream for {domain} is clear.</p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in-up">
        {issues.map((issue, idx) => (
          <div 
            key={issue.id} 
            className="group relative bg-card/40 backdrop-blur-xl border border-border/50 rounded-[28px] p-6 hover:shadow-2xl transition-all duration-500 overflow-hidden"
          >
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Badge className={cn("text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border-none", STATUS_COLORS[issue.status])}>
                    {STATUS_LABELS[issue.status]}
                  </Badge>
                  <Badge variant="outline" className={cn("text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-background/50", SEVERITY_COLORS[issue.severity])}>
                    {issue.severity}
                  </Badge>
                </div>
              </div>

              {issue.imageUrl && (
                 <div className="relative h-40 w-full rounded-2xl overflow-hidden mb-4 border border-border/20 shadow-inner">
                    <img src={issue.imageUrl} className="h-full w-full object-cover" alt="Evidence" />
                    <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md text-white text-[8px] font-black px-2 py-1 rounded-md uppercase tracking-widest">
                       Reporter Evidence
                    </div>
                 </div>
              )}

              {issue.resolutionImageUrl && (
                 <div className="relative h-40 w-full rounded-2xl overflow-hidden mb-4 border-2 border-emerald-500/20 shadow-inner shadow-emerald-500/10">
                    <img src={issue.resolutionImageUrl} className="h-full w-full object-cover" alt="Resolution Proof" />
                    <div className="absolute top-2 right-2 bg-emerald-600 backdrop-blur-md text-white text-[8px] font-black px-2 py-1 rounded-md uppercase tracking-widest flex items-center gap-1">
                       <CheckCircle2 className="h-2.5 w-2.5" /> Institutional Proof
                    </div>
                 </div>
              )}

              <h3 className="font-black text-lg text-foreground tracking-tight mb-2 line-clamp-1">{issue.title}</h3>
              <p className="text-xs text-muted-foreground font-medium line-clamp-2 mb-4 h-8">{issue.description}</p>
              
              <div className="grid grid-cols-2 gap-3 mb-5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                <div className="flex items-center gap-2 bg-muted/30 px-3 py-2 rounded-xl">
                  <MapPin className="h-3 w-3 text-primary" />
                  <span className="truncate">{issue.building}</span>
                </div>
                <div className="flex items-center gap-2 bg-muted/30 px-3 py-2 rounded-xl">
                  <Clock className="h-3 w-3 text-primary" />
                  <span>{new Date(issue.createdAt).toLocaleDateString()}</span>
                </div>
                {issue.estimated_resolution && (
                  <div className="col-span-2 flex items-center gap-2 bg-blue-500/5 border border-blue-500/10 px-3 py-2 rounded-xl text-blue-600 font-black">
                    <Zap className="h-3 w-3" />
                    <span>Est. Resolution: {issue.estimated_resolution}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-border/40">
                {user?.role === "staff" ? (
                   <div className="flex-1 flex gap-2">
                      {(issue.status !== "resolved" && issue.status !== "closed" && issue.status !== "rejected" && issue.status !== "in_progress" && issue.status !== "verification_pending") && (
                         <Button 
                           variant="outline" size="sm" className="flex-1 h-11 rounded-2xl font-black text-[10px] uppercase tracking-widest bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 border-emerald-500/20"
                           onClick={() => { setStartingTaskId(issue.id); setChecklist({ gear: false, tools: false, geofence: false }); setEstTime("1 hour"); }}
                         >
                            <Play className="h-3.5 w-3.5 mr-2" /> Start Task
                         </Button>
                      )}
                      {(issue.status !== "resolved" && issue.status !== "closed" && issue.status !== "rejected" && issue.status !== "verification_pending") && (
                         <Button 
                           variant="default" size="sm" className="flex-1 h-11 rounded-2xl font-black text-[10px] uppercase tracking-widest bg-indigo-600 hover:bg-indigo-700 shadow-xl shadow-indigo-500/20"
                           onClick={() => setResolvingId(issue.id)}
                         >
                            <CheckCircle2 className="h-3.5 w-3.5 mr-2" /> Resolve Incident
                         </Button>
                      )}
                      {issue.status === "resolved" && (
                         <div className="flex-1 h-11 flex items-center justify-center gap-2 bg-emerald-500/10 rounded-2xl text-emerald-600 italic font-black text-[10px] uppercase tracking-widest border border-emerald-500/20">
                            <ShieldCheck className="h-4 w-4" /> Finalized Protocol
                         </div>
                      )}
                   </div>
                ) : (user?.role === "faculty" || user?.role === "warden") ? (
                   <Button 
                    variant="default" size="sm" 
                    className={cn(
                        "h-11 flex-1 rounded-2xl font-black text-xs shadow-xl transition-all",
                        issue.status === "assigned" || issue.status === "in_progress" 
                          ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 shadow-none hover:bg-emerald-500/10" 
                          : "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/20 text-white"
                    )}
                    disabled={issue.status === "assigned" || issue.status === "in_progress" || issue.status === "resolved"}
                    onClick={() => { 
                      const staffs = getUsers().filter(u => u.role === "staff");
                      if (staffs.length === 0) {
                        toast.error("Institutional Error", { description: "No staff personnel currently active in sector." });
                        return;
                      }
                      escalateIssue(issue.id, staffs[0].id, staffs[0].name, user?.role); 
                      toast.success(`Priority Dispatch Active`, { description: `Incident assigned to ${staffs[0].name}.` });
                      refresh(); 
                    }}
                  >
                    <ArrowUpRight className="h-3.5 w-3.5 mr-2" /> 
                    {issue.status === "assigned" || issue.status === "in_progress" ? "In Progress" : `Direct Dispatch`}
                  </Button>
                ) : (
                  <div className="flex bg-muted/20 rounded-2xl p-1 gap-1 flex-1">
                    {issue.status === "resolved" ? (
                      <div className="flex-1 h-9 flex items-center justify-center gap-2 bg-slate-500/10 rounded-xl text-slate-500 font-black text-[9px] uppercase tracking-[0.2em]">
                         <Lock className="h-3 w-3" /> Governance Finalized
                      </div>
                    ) : (
                      <>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          disabled={!isFeatureEnabled("feat-4")}
                          className={cn(
                            "h-9 flex-1 rounded-xl transition-all duration-300",
                            issue.userVotes?.[user?.id || ""] === "upvote" ? "bg-emerald-500/10 text-emerald-600" : "text-muted-foreground hover:text-emerald-600"
                          )}
                          onClick={() => { 
                            if (user) { 
                              if (issue.reporterId === user.id) {
                                toast.error("Action Forbidden", {
                                  description: "You cannot vote on your own reported issue (even if anonymous)."
                                });
                                return;
                              }
                              voteIssue(issue.id, "upvote", user.id); 
                              refresh(); 
                            } 
                          }}
                        >
                          <ThumbsUp className={cn("h-3.5 w-3.5 mr-1.5", issue.userVotes?.[user?.id || ""] === "upvote" ? "fill-emerald-600" : "")} />
                          <span className="text-xs font-black">{issue.upvotes}</span>
                        </Button>
                        <div className="w-px h-4 bg-border/40 self-center" />
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          disabled={!isFeatureEnabled("feat-4")}
                          className={cn(
                            "h-9 flex-1 rounded-xl transition-all duration-300",
                            issue.userVotes?.[user?.id || ""] === "downvote" ? "bg-red-500/10 text-red-600" : "text-muted-foreground hover:text-red-600"
                          )}
                          onClick={() => { 
                            if (user) { 
                              if (issue.reporterId === user.id) {
                                toast.error("Action Forbidden", {
                                  description: "You cannot vote on your own reported issue (even if anonymous)."
                                });
                                return;
                              }
                              voteIssue(issue.id, "downvote", user.id); 
                              refresh(); 
                            } 
                          }}
                        >
                          <ThumbsDown className={cn("h-3.5 w-3.5 mr-1.5", issue.userVotes?.[user?.id || ""] === "downvote" ? "fill-red-600" : "")} />
                          <span className="text-xs font-black">{issue.downvotes}</span>
                        </Button>
                        <div className="w-px h-4 bg-border/40 self-center" />
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          disabled={!isFeatureEnabled("feat-4")}
                          className={cn(
                            "h-9 flex-1 rounded-xl transition-all duration-300",
                            issue.userSupports?.[user?.id || ""] ? "bg-blue-500/10 text-blue-600" : "text-muted-foreground hover:text-blue-600"
                          )}
                          onClick={() => { if (user) { supportIssue(issue.id, user.id); refresh(); } }}
                        >
                          <ShieldCheck className={cn("h-3.5 w-3.5 mr-1.5", issue.userSupports?.[user?.id || ""] ? "fill-blue-600" : "")} />
                          <span className="text-[10px] font-black uppercase tracking-tight">Support Rep.</span>
                        </Button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const isWarden = user?.role === "warden";
  const isFaculty = user?.role === "faculty";
  const isHosteller = user?.role === "hosteller";
  const isAdminOrDev = user?.role === "admin" || user?.role === "developer";
  
  const roleDomainRestriction = restrictToDomain || (isFaculty ? "campus" : isWarden ? "hostel" : null);
  const showTabs = !restrictToDomain && !roleDomainRestriction && (showHostelTab || isHosteller || isAdminOrDev);
  
  return (
    <div className="space-y-4 w-full">
      {/* Start Task Modal */}
      {startingTaskId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
           <Card className="w-full max-w-md bg-card border-border/40 shadow-2xl rounded-[32px] overflow-hidden">
              <div className="p-8 space-y-6">
                 <div className="flex justify-between items-center mb-2 font-sans">
                    <h3 className="text-xl font-black tracking-tight uppercase">Operational Dispatch</h3>
                    <Button variant="ghost" size="icon" className="rounded-full" onClick={() => setStartingTaskId(null)}>
                       <X className="h-5 w-5" />
                    </Button>
                 </div>
                 <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest leading-relaxed">
                   Verify tactical equipment & logistics checklist before beginning site anomaly rectification.
                 </p>
                 
                 <div className="space-y-3 bg-muted/20 p-4 rounded-2xl border border-border/40">
                   <div className="flex items-center gap-3 cursor-pointer" onClick={() => setChecklist(c => ({ ...c, gear: !c.gear }))}>
                     <input type="checkbox" checked={checklist.gear} readOnly className="rounded border-border text-primary focus:ring-primary/20 h-4 w-4 bg-transparent cursor-pointer" />
                     <span className="text-[10px] font-black uppercase tracking-widest text-foreground/80">Safety & High-Vis Gear Equipped</span>
                   </div>
                   <div className="flex items-center gap-3 cursor-pointer" onClick={() => setChecklist(c => ({ ...c, tools: !c.tools }))}>
                     <input type="checkbox" checked={checklist.tools} readOnly className="rounded border-border text-primary focus:ring-primary/20 h-4 w-4 bg-transparent cursor-pointer" />
                     <span className="text-[10px] font-black uppercase tracking-widest text-foreground/80">Anomaly Repair Tools Inspected</span>
                   </div>
                   <div className="flex items-center gap-3 cursor-pointer" onClick={() => setChecklist(c => ({ ...c, geofence: !c.geofence }))}>
                     <input type="checkbox" checked={checklist.geofence} readOnly className="rounded border-border text-primary focus:ring-primary/20 h-4 w-4 bg-transparent cursor-pointer" />
                     <span className="text-[10px] font-black uppercase tracking-widest text-foreground/80">Geofence Coordinates Confirmed</span>
                   </div>
                 </div>

                 <div className="space-y-2">
                   <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground font-sans">Estimated Rectification Time</label>
                   <Select value={estTime} onValueChange={setEstTime}>
                     <SelectTrigger className="w-full h-12 rounded-xl bg-muted/30 border-none focus:ring-primary/20 font-black text-[10px] uppercase tracking-widest font-sans">
                       <SelectValue placeholder="Select Duration" />
                     </SelectTrigger>
                     <SelectContent className="rounded-xl">
                       <SelectItem value="30 minutes" className="text-xs font-black">30 Minutes</SelectItem>
                       <SelectItem value="1 hour" className="text-xs font-black">1 Hour</SelectItem>
                       <SelectItem value="3 hours" className="text-xs font-black">3 Hours</SelectItem>
                       <SelectItem value="1 day" className="text-xs font-black">1 Working Day</SelectItem>
                       <SelectItem value="2 days" className="text-xs font-black">2 Working Days</SelectItem>
                       <SelectItem value="3 days" className="text-xs font-black">3 Working Days</SelectItem>
                       <SelectItem value="5 days" className="text-xs font-black">5 Working Days (1 Week)</SelectItem>
                     </SelectContent>
                   </Select>
                 </div>

                 <div className="flex gap-3 pt-2">
                    <Button variant="outline" className="flex-1 h-14 rounded-2xl font-black text-xs uppercase tracking-widest border-border/60" onClick={() => setStartingTaskId(null)}>Abstain</Button>
                    <Button 
                      className="flex-1 h-14 rounded-2xl font-black text-xs uppercase tracking-widest bg-indigo-600 hover:bg-indigo-700 shadow-xl shadow-indigo-500/20 text-white" 
                      disabled={!checklist.gear || !checklist.tools || !checklist.geofence}
                      onClick={() => {
                        updateIssueStatus(startingTaskId, "in_progress");
                        const issue = getIssues().find(i => i.id === startingTaskId);
                        if (issue) {
                          issue.estimated_resolution = estTime;
                          const { firebase: fb } = require("@/lib/firebase");
                          fb.from("issues").update({
                            estimated_resolution: estTime,
                            status: "in_progress"
                          }).eq("id", startingTaskId);
                        }
                        toast.success("Operations Dispatched", { description: "Tactical checklist logged. Status updated to Active." });
                        setStartingTaskId(null);
                        refresh();
                      }}
                    >
                       Begin Operations
                    </Button>
                 </div>
              </div>
           </Card>
        </div>
      )}

      {/* Resolution Modal */}
      {resolvingId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
           <Card className="w-full max-w-md bg-card border-border/40 shadow-2xl rounded-[32px] overflow-hidden">
              <div className="p-8 space-y-6 text-center">
                 <div className="flex justify-between items-center mb-2 font-sans">
                    <h3 className="text-xl font-black tracking-tight uppercase">Resolution Protocol</h3>
                    <Button variant="ghost" size="icon" className="rounded-full" onClick={() => setResolvingId(null)}>
                       <X className="h-5 w-5" />
                    </Button>
                 </div>
                 <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest leading-relaxed">
                   Please upload final maintenance proof. <br /> Institutional archives require visual verification of the resolved state.
                 </p>
                 
                 <div className="relative group aspect-video rounded-3xl border-2 border-dashed border-border/40 bg-muted/5 overflow-hidden flex items-center justify-center transition-all hover:border-primary/50">
                    {resolutionImg ? (
                       <>
                         <img src={resolutionImg} className="h-full w-full object-cover" />
                         <Button 
                           variant="destructive" size="icon" className="absolute top-2 right-2 rounded-full h-8 w-8" 
                           onClick={() => setResolutionImg("")}
                         >
                            <X className="h-4 w-4" />
                         </Button>
                       </>
                    ) : (
                       <label className="cursor-pointer flex flex-col items-center gap-3">
                          <div className="p-4 rounded-2xl bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                             <Camera className="h-8 w-8" />
                          </div>
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60">Capture Resolution Evidence</span>
                          <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                             const file = e.target.files?.[0];
                             if (file) {
                               const reader = new FileReader();
                               reader.onloadend = async () => {
                                  const compressed = await compressImage(reader.result as string);
                                  setResolutionImg(compressed);
                                }
                               reader.readAsDataURL(file);
                             }
                          }} />
                       </label>
                    )}
                 </div>

                 <div className="flex gap-3 pt-2">
                    <Button variant="outline" className="flex-1 h-14 rounded-2xl font-black text-xs uppercase tracking-widest border-border/60" onClick={() => { setResolvingId(null); setResolutionImg(""); }}>Cancel</Button>
                    <Button 
                      className="flex-1 h-14 rounded-2xl font-black text-xs uppercase tracking-widest bg-emerald-600 hover:bg-emerald-700 shadow-xl shadow-emerald-600/20 text-white" 
                      disabled={!resolutionImg || isVerifying}
                      onClick={() => handleResolve(resolvingId)}
                    >
                       {isVerifying ? "Verifying..." : "Commit to Archives"}
                    </Button>
                 </div>
              </div>
           </Card>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-4">
        <div className="flex flex-col flex-1 gap-3 w-full">
          <div className="relative group flex-1 w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Search protocol stream..." 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              className="h-10 pl-9 rounded-lg bg-muted/30 border-none transition-all focus:ring-primary/20 text-sm font-sans" 
            />
          </div>
        </div>
        <div className="w-full sm:w-auto">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-[160px] h-10 rounded-lg bg-muted/30 border-none focus:ring-primary/20 font-semibold text-xs tracking-wide font-sans">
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

      {showTabs ? (
        <Tabs defaultValue={isHosteller ? "hostel" : "campus"} className="w-full">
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
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground font-sans">
                 {roleDomainRestriction === "hostel" ? "Residential Authority Stream" : "Institutional Governance Stream"}
              </span>
           </div>
           {renderIssues(roleDomainRestriction || "campus")}
        </div>
      )}
    </div>
  );
}
