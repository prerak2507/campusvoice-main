"use client";

import { useState, useEffect } from "react";
import { getIssues, deleteIssue, updateIssueDescription, Issue, STATUS_LABELS, STATUS_COLORS, SEVERITY_COLORS, IssueDomain, IssueStatus, subscribeToStore } from "@/lib/mock-data";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState } from "@/components/EmptyState";
import { Search, FileText, Clock, MapPin, ThumbsUp, ThumbsDown, Users, Sparkles, Filter, ChevronRight, AlertCircle, History, Trash2, PenTool } from "lucide-react";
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
  const [isEditing, setIsEditing] = useState(false);
  const [editedDesc, setEditedDesc] = useState(issue.description);
  const [isChecking, setIsChecking] = useState(false);

  const handleSaveDescription = async () => {
    setIsChecking(true);
    await new Promise(r => setTimeout(r, 600)); // Simulated AI scan latency
    
    // 1. AI Profanity / Abuse Guard (Multi-language English & Hindi)
    const HINDI_OFFENSIVE = ["chut", "chutiya", "bkl", "mc", "bc", "madarchod", "bhadwa", "harami", "sala", "kamine", "randi", "laundi", "loda", "lauda", "chuda", "gaand", "gand", "gandu", "muth", "bhosda", "bhosdike", "teri maa"];
    const ENGLISH_OFFENSIVE = ["fuck", "shit", "bitch", "asshole", "crap", "bastard", "idiot", "stupid", "damn", "foul", "abuse", "scam"];
    const ROMANCE_OFFENSIVE = ["i love you", "love you", "crush", "date me", "girlfriend", "boyfriend", "gf", "bf", "kiss", "sexy", "hot", "flirt", "proposal", "marry me"];
    const TARGETED_NAMES = ["rahul", "priya", "arjun", "sita", "amit", "vikram", "sneha", "pooja", "rohit", "ananya", "divya", "aditya", "ayush", "neha", "karan", "vivek"];

    const textToScan = editedDesc.toLowerCase();
    
    // Check profanity
    const hasProfanity = [...ENGLISH_OFFENSIVE, ...HINDI_OFFENSIVE].some(word => textToScan.includes(word));
    // Check romance or targeted harassment
    const hasRomanceOrName = ROMANCE_OFFENSIVE.some(word => textToScan.includes(word)) ||
      TARGETED_NAMES.some(name => textToScan.includes(name) && /(love|crush|date|sexy|hot|friend|scam|idiot|stupid|bastard)/i.test(textToScan));

    if (hasProfanity || hasRomanceOrName) {
      toast.error("Content Rejected", { 
        description: "Foul language, offensive content, personal targeting or off-topic romance detected by AI Abuse Guard." 
      });
      // Clear description as requested ("if something foul or toxic is written then it should be deleted")
      setEditedDesc("");
      setIsChecking(false);
      return;
    }

    // 2. AI Image-Text Consistency (Context Alignment Matcher)
    const CATEGORY_KEYWORDS: Record<string, string[]> = {
      electrical: ["light", "wire", "ac", "fan", "electricity", "switch", "short circuit", "board", "power", "plug", "socket", "meter", "fuse", "bulb", "tube", "spark"],
      plumbing: ["water", "leak", "pipe", "tap", "drain", "clog", "flush", "sink", "basin", "toilet", "washroom", "overflow", "sewage", "drip", "tapwater"],
      "water supply": ["water", "leak", "pipe", "tap", "drain", "clog", "flush", "sink", "basin", "toilet", "washroom", "overflow", "sewage", "drip", "tapwater"],
      washroom: ["water", "leak", "pipe", "tap", "drain", "clog", "flush", "sink", "basin", "toilet", "washroom", "overflow", "sewage", "drip", "tapwater"],
      hvac: ["ac", "air condition", "filter", "heating", "cooling", "ventilation", "chiller", "compressor", "temperature", "fan", "heater"],
      infrastructure: ["wall", "crack", "paint", "cement", "tile", "floor", "brick", "leakage", "seepage", "door", "window", "roof", "ceiling", "stairs", "furniture", "table", "chair", "desk", "railing"],
      furniture: ["chair", "table", "desk", "bench", "cupboard", "almirah", "furniture", "sofa", "railing", "door", "window", "board"],
      "room maintenance": ["wall", "crack", "paint", "cement", "tile", "floor", "brick", "leakage", "seepage", "door", "window", "roof", "ceiling", "stairs", "furniture", "table", "chair", "desk", "railing"],
      "common area": ["wall", "crack", "paint", "cement", "tile", "floor", "brick", "leakage", "seepage", "door", "window", "roof", "ceiling", "stairs", "furniture", "table", "chair", "desk", "railing"],
      cleanliness: ["trash", "garbage", "dustbin", "waste", "litter", "smell", "dirt", "sweep", "dump", "clean", "hygiene", "plastic", "refuse", "debris", "leaves", "scrap", "canteen", "mess", "food"],
      sanitation: ["trash", "garbage", "dustbin", "waste", "litter", "smell", "dirt", "sweep", "dump", "clean", "hygiene", "plastic", "refuse", "debris", "leaves", "scrap", "canteen", "mess", "food"],
      "it/network": ["wifi", "router", "lan", "internet", "ethernet", "port", "network", "offline", "cable", "speed", "connection"],
      it_services: ["wifi", "router", "lan", "internet", "ethernet", "port", "network", "offline", "cable", "speed", "connection"],
      academic: ["projector", "screen", "desk", "bench", "board", "marker", "lab", "computer", "pc", "monitor", "key", "mouse", "speaker"],
      "mess/food": ["food", "mess", "canteen", "kitchen", "hygiene", "plate", "water", "trash", "garbage", "dirty", "clean"],
      landscaping: ["tree", "plant", "garden", "lawn", "leaves", "dirt", "grass", "pot", "soil", "branch"],
      "pest control": ["cockroach", "bug", "ant", "pest", "mosquito", "rodent", "rat", "spray", "hygiene"],
      safety: ["wire", "fire", "danger", "hazard", "threat", "guard", "security", "camera", "alarm", "accident"],
      security: ["guard", "security", "camera", "alarm", "lock", "gate", "threat", "theft", "unauthorized", "safety"]
    };

    // Generic infrastructure terms that are acceptable in any description
    const GENERIC_INFRA_TERMS = ["broken", "damage", "fault", "repair", "fix", "issue", "working", "problem", "maintenance", "malfunction", "ruined", "deteriorated"];

    const cleanCategory = (issue.category || "").toLowerCase();
    const relatedKeywords = CATEGORY_KEYWORDS[cleanCategory] || [];
    const allAcceptableKeywords = [...relatedKeywords, ...GENERIC_INFRA_TERMS];

    const hasSemanticAlignment = allAcceptableKeywords.some(keyword => textToScan.includes(keyword));

    if (!hasSemanticAlignment) {
      toast.error("AI Alignment Guard: Context Mismatch", {
        description: "The edited description does not match the category analyzed from the image. Please describe the infrastructure issue."
      });
      // Clear description as requested ("if something foul or toxic is written then it should be deleted")
      setEditedDesc("");
      setIsChecking(false);
      return;
    }
    
    updateIssueDescription(issue.id, editedDesc);
    setIsEditing(false);
    setIsChecking(false);
    toast.success("Description Updated", { description: "Changes committed to dynamic report state." });
  };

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
            {issue.isAnonymous && (
              <Badge className="bg-indigo-500/20 text-indigo-500 border border-indigo-500/30 text-[9px] font-black uppercase tracking-widest">
                ANONYMOUS
              </Badge>
            )}
            <span className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-widest ml-auto font-mono">
              REF: {issue.id.substring(0, 8)}
            </span>
          </div>

          <div>
            <div className="flex items-center gap-3">
              <h3 className="font-black text-xl text-foreground tracking-tight group-hover:text-primary transition-colors truncate">{issue.title}</h3>
              {!isEditing && (
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => setIsEditing(true)} 
                  className="w-7 h-7 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors shrink-0"
                >
                  <PenTool className="w-3.5 h-3.5" />
                </Button>
              )}
            </div>
            
            {isEditing ? (
              <div className="mt-2 space-y-2">
                <Input 
                  value={editedDesc}
                  onChange={e => setEditedDesc(e.target.value)}
                  className="h-10 text-sm bg-background border-primary/20 rounded-xl"
                  disabled={isChecking}
                />
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    onClick={handleSaveDescription} 
                    disabled={isChecking} 
                    className="rounded-lg text-[10px] font-black uppercase tracking-widest bg-primary text-white"
                  >
                    {isChecking ? "Scanning..." : "Save"}
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => { setIsEditing(false); setEditedDesc(issue.description); }} 
                    disabled={isChecking} 
                    className="rounded-lg text-[10px] font-black uppercase tracking-widest text-muted-foreground"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground font-medium line-clamp-1 mt-1">{issue.description}</p>
            )}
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

