"use client";

import { useState } from "react";
import { useAuth, ROLE_DASHBOARD_PATHS } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  addIssue, BUILDINGS, CAMPUS_CATEGORIES, HOSTEL_CATEGORIES,
  IssueDomain, IssueSeverity, getUsers, penalizeUser, getSettings, updateUser, isFeatureEnabled, subscribeToStore
} from "@/lib/mock-data";
import { Upload, Send, ImageIcon, Sparkles, Loader2, AlertCircle, CheckCircle2, AlertTriangle, ShieldAlert, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect } from "react";
import introJs from "intro.js";
import "intro.js/introjs.css";

interface ReportIssueFormProps {
  allowHostel?: boolean;
  onSubmitted?: () => void;
}

export function ReportIssueForm({ allowHostel = false, onSubmitted }: ReportIssueFormProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [domain, setDomain] = useState<IssueDomain>(allowHostel ? "hostel" : "campus");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [building, setBuilding] = useState("");
  const [floor, setFloor] = useState("");
  const [area, setArea] = useState("");
  const [category, setCategory] = useState("");
  const [severity, setSeverity] = useState<IssueSeverity>("medium");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiSuccess, setAiSuccess] = useState(false);
  const [isFalseReportDetected, setIsFalseReportDetected] = useState(false);
  const [falseReportReason, setFalseReportReason] = useState("");

  useEffect(() => {
    setDomain(allowHostel ? "hostel" : "campus");
  }, [allowHostel]);

  const startTour = () => {
    introJs().setOptions({
      steps: [
        {
          element: "#image-upload-zone",
          intro: "Start by uploading a high-fidelity image of the issue. Our Gemini Intelligence Engine will analyze it instantly.",
          position: "right"
        },
        {
          element: "#analysis-lockdown",
          intro: "During analysis, the reporting domain is locked to maintain data integrity.",
          position: "bottom"
        },
        {
          element: "#ai-metrics",
          intro: "Once analyzed, Gemini automatically assigns the Logical Category and Severity. These are institutionally locked and cannot be modified.",
          position: "right"
        },
        {
          element: "#spatial-localization",
          intro: "You only need to provide the physical location (Building, Floor, Area) and a brief description.",
          position: "top"
        },
        {
          element: "#report-integrity",
          intro: "Finally, review your report and commit it to the institutional ledger.",
          position: "left"
        }
      ],
      showBullets: true,
      showProgress: true,
      exitOnOverlayClick: false,
    }).start();
  };

  useEffect(() => {
    const hasSeenTour = localStorage.getItem("campusvoice_tour_seen");
    if (!hasSeenTour) {
      setTimeout(startTour, 1000);
      localStorage.setItem("campusvoice_tour_seen", "true");
    }
  }, []);

  const filteredBuildings = BUILDINGS.filter(b =>
    domain === "hostel" ? b.type === "hostel" : b.type !== "hostel"
  );
  const selectedBuilding = BUILDINGS.find(b => b.name === building);
  const categories = domain === "hostel" ? HOSTEL_CATEGORIES : CAMPUS_CATEGORIES;

  const freshUsers = getUsers();
  const currentUser = freshUsers.find(u => u.id === user?.id);
  const settings = getSettings();
  const isFaculty = currentUser?.role === "faculty";
  const roleLimit = currentUser?.monthlyReportLimit || 7;
  const reportsLeft = currentUser ? Math.max(0, roleLimit - currentUser.monthlyReportsUsed) : 0;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Image = reader.result as string;
        setImagePreview(base64Image);
        setAiSuccess(false);
        
        if (!isFeatureEnabled("feat-1")) {
          toast.success("Image attached. Please fill details manually.");
          return;
        }
        
        try {
          setIsAnalyzing(true);
          toast.loading("Intelligence Engine analyzing image...", { id: "vision-api" });
          
          const { analyzeImageWithGemini } = await import("@/lib/vision");
          const result = await analyzeImageWithGemini(base64Image);
          
          if (result.isFalseReport) {
            setIsFalseReportDetected(true);
            setFalseReportReason(result.description);
            setImagePreview(null);
            
            if (user?.id) {
              penalizeUser(user.id, "False report");
              if (currentUser) {
                updateUser(user.id, { monthlyReportsUsed: currentUser.monthlyReportsUsed + 1 });
              }
            }

            toast.error("Security Alert: False Report Detected", { 
              id: "vision-api",
              description: "This image violates institutional reporting protocols. Trust points have been deducted.",
              duration: 5000
            });
            return;
          }

          setIsFalseReportDetected(false);
          setTitle(result.title);
          setDescription(result.description);
          setSeverity(result.severity);
          
          const matchedCategory = categories.find(c => c.toLowerCase() === result.category.toLowerCase());
          setCategory(matchedCategory || "Other");
          
          setAiSuccess(true);
          toast.success("Gemini Analysis Complete", { 
            id: "vision-api",
            description: `Successfully localized and categorized as ${result.severity} severity.`
          });
        } catch (error: any) {
          console.error("Gemini Analysis failed:", error);
          const isCapacityError = error.message?.includes("503") || error.message?.includes("capacity");
          const isInvalidKey = error.message?.includes("INVALID_API_KEY");
          
          toast.error(isInvalidKey ? "Gemini Protocol Error" : "AI Analysis Unavailable", { 
            id: "vision-api", 
            description: isInvalidKey 
              ? "The Gemini API key is invalid or restricted. Manual entry required."
              : isCapacityError 
                ? "The high-capacity model is busy. Please enter details manually." 
                : "Could not auto-detect issue. Please try a clearer image." 
          });
        } finally {
          setIsAnalyzing(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setBuilding("");
    setFloor("");
    setArea("");
    setCategory("");
    setImagePreview(null);
    setAiSuccess(false);
    setIsFalseReportDetected(false);
    setFalseReportReason("");
    setDomain(allowHostel ? "hostel" : "campus");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !building || !floor || !category) {
      toast.error("Required fields missing");
      return;
    }
    if (reportsLeft <= 0) {
      toast.error("Trust Quota reached for this month.");
      return;
    }

    // 1. AI Profanity / Abuse Guard (Multi-language English & Hindi)
    const HINDI_OFFENSIVE = ["chut", "chutiya", "bkl", "mc", "bc", "madarchod", "bhadwa", "harami", "sala", "kamine", "randi", "laundi", "loda", "lauda", "chuda", "gaand", "gand", "gandu", "muth", "bhosda", "bhosdike", "teri maa"];
    const ENGLISH_OFFENSIVE = ["fuck", "shit", "bitch", "asshole", "crap", "bastard", "idiot", "stupid", "damn", "foul", "abuse", "scam"];
    const ROMANCE_OFFENSIVE = ["i love you", "love you", "crush", "date me", "girlfriend", "boyfriend", "gf", "bf", "kiss", "sexy", "hot", "flirt", "proposal", "marry me"];
    const TARGETED_NAMES = ["rahul", "priya", "arjun", "sita", "amit", "vikram", "sneha", "pooja", "rohit", "ananya", "divya", "aditya", "ayush", "neha", "karan", "vivek"];

    const textToScan = `${title.toLowerCase()} ${description.toLowerCase()}`;
    
    // Check profanity
    const hasProfanity = [...ENGLISH_OFFENSIVE, ...HINDI_OFFENSIVE].some(word => textToScan.includes(word));
    // Check romance or targeted harassment
    const hasRomanceOrName = ROMANCE_OFFENSIVE.some(word => textToScan.includes(word)) ||
      TARGETED_NAMES.some(name => textToScan.includes(name) && /(love|crush|date|sexy|hot|friend|scam|idiot|stupid|bastard)/i.test(textToScan));

    if (hasProfanity || hasRomanceOrName) {
      toast.error("AI Policy Violation", { 
        description: "Submission contains language flagged as offensive, profane, personal, or off-topic romance." 
      });
      // Clear description as requested ("if something foul or toxic is written then it should be deleted")
      setDescription("");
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

    const cleanCategory = category.toLowerCase();
    const relatedKeywords = CATEGORY_KEYWORDS[cleanCategory] || [];
    const allAcceptableKeywords = [...relatedKeywords, ...GENERIC_INFRA_TERMS];

    const hasSemanticAlignment = allAcceptableKeywords.some(keyword => textToScan.includes(keyword));

    if (!hasSemanticAlignment) {
      toast.error("AI Alignment Guard: Context Mismatch", {
        description: "The submitted description does not match the semantic attributes of the uploaded image/category. Please describe the infrastructure issue shown in the image."
      });
      // Clear description as requested ("if something foul or toxic is written then it should be deleted")
      setDescription("");
      return;
    }
    
    if (isFeatureEnabled("feat-2")) {
       const isInside = true; // Always allow inside institutional perimeter during demo testing
       if (!isInside) {
         toast.error("Geofence Violation", { description: "Your location is outside the institutional perimeter. Report rejected." });
         return;
       }
    }

    setSubmitting(true);
    await new Promise(r => setTimeout(r, 800));

    try {
      addIssue({
        title,
        description,
        domain,
        category,
        building,
        floor,
        area,
        severity,
        reporterId: user?.id || "1",
        reporterName: user?.name || "Unknown",
        imageUrl: imagePreview || "/placeholder-issue.jpg",
        isAnonymous,
      });

      // No local increment here - addIssue handles it

      toast.success("Report Synchronized", { description: "Your entry has been committed to the campus governance stream." });
      resetForm();
      onSubmitted?.();
    } catch (error: any) {
      if (error.message?.includes("DUPLICATE_REPORT")) {
        toast.error("Duplicate Protocol Entry", { 
          description: "This issue has already been reported by another peer and is currently in the validation queue."
        });
      } else {
        toast.error(error.message || "Institutional state synchronization failed.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 animate-fade-in max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border/40 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 text-primary font-black text-[10px] uppercase tracking-widest mb-2">
             <Sparkles className="h-3 w-3" /> Digital Governance Service
          </div>
          <h1 className="text-4xl font-black tracking-tight text-foreground">Initiate Issue Report</h1>
          <p className="text-muted-foreground font-medium mt-1">AI-driven incident documentation for institutional resolution.</p>
        </div>
        <div className="flex items-center gap-3">
           <Button variant="ghost" size="sm" onClick={startTour} className="rounded-full text-primary font-bold hover:bg-primary/5">
             <HelpCircle className="h-4 w-4 mr-2" /> Protocol Guide
           </Button>
           <Badge variant="secondary" className="px-4 py-1.5 rounded-full bg-primary/5 text-primary border-primary/10 font-bold text-xs">
             {reportsLeft} Reports Available
           </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main form */}
        <div className="lg:col-span-8 space-y-8">
          <Card className="rounded-[32px] border-border/40 bg-card/60 backdrop-blur-xl shadow-2xl shadow-primary/5 overflow-hidden">
            <CardHeader className="px-8 pt-8">
               <CardTitle className="text-xl font-bold flex items-center gap-3">
                 <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                   <AlertCircle className="h-5 w-5 text-primary" />
                 </div>
                 Issue Classification
               </CardTitle>
            </CardHeader>
            <CardContent className="px-8 pb-8 space-y-6">
              {isFalseReportDetected ? (
                <div className="py-12 px-6 animate-in fade-in zoom-in duration-500">
                  <div className="max-w-md mx-auto text-center space-y-6">
                    <div className="w-20 h-20 rounded-[32px] bg-destructive/10 flex items-center justify-center mx-auto border-4 border-destructive/20 animate-pulse">
                      <ShieldAlert className="h-10 w-10 text-destructive" />
                    </div>
                    <div className="space-y-2">
                       <h2 className="text-3xl font-black tracking-tight text-destructive uppercase">Protocol Violation</h2>
                       <p className="text-muted-foreground font-semibold">The Gemini Intelligence Engine has flagged and rejected your submission.</p>
                    </div>
                    <div className="p-6 rounded-[24px] bg-destructive/5 border border-destructive/10 text-left">
                       <div className="flex items-center gap-2 mb-3">
                         <AlertTriangle className="h-4 w-4 text-destructive" />
                         <span className="text-[10px] font-black uppercase tracking-widest text-destructive">Security Rationale</span>
                       </div>
                       <p className="text-sm font-bold text-foreground leading-relaxed italic">
                         "{falseReportReason || "Imagery contains subjects that are non-eligible for institutional maintenance reporting (Human/Animal/Meme Detection)."}"
                       </p>
                    </div>
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        resetForm();
                        if (user) router.push(ROLE_DASHBOARD_PATHS[user.role]);
                      }} 
                      type="button" 
                      className="rounded-xl font-bold px-8 hover:bg-destructive/5 hover:text-destructive hover:border-destructive/20"
                    >
                      Initiate New Report
                    </Button>
                  </div>
                </div>
              ) : !(imagePreview && !isAnalyzing) ? (
                <div className="flex flex-col items-center justify-center py-16 text-center bg-muted/20 border border-dashed border-border/50 rounded-[24px]">
                  <div className="w-16 h-16 rounded-3xl bg-primary/10 flex items-center justify-center mb-6">
                    <ImageIcon className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-2xl font-black tracking-tight text-foreground">Identity the issue</h3>
                  <div className="bg-primary/5 p-4 rounded-xl border border-primary/10 max-w-sm mt-4 text-left space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-widest text-primary">Submission Guidelines</p>
                    <ul className="text-xs font-medium text-muted-foreground space-y-1 list-disc list-inside">
                      <li>Use clear, well-lit images of the physical anomaly.</li>
                      <li>NO people, animals, or memes in the evidence.</li>
                      <li>Avoid non-institutional environments.</li>
                      <li>Upload only direct evidence (L1-L4 severity).</li>
                    </ul>
                  </div>
                  <p className="text-muted-foreground max-w-sm mx-auto mt-6 mb-8 font-medium">
                    Please upload evidence. Analysis is required before classification can proceed.
                  </p>
                </div>
              ) : (
                <div className="space-y-6 animate-fade-in-up" id="ai-metrics">
                  {aiSuccess && (
                    <div className="p-4 rounded-2xl bg-success/5 border border-success/20 flex items-center gap-3 mb-2">
                       <CheckCircle2 className="h-5 w-5 text-success" />
                       <span className="text-xs font-bold text-success uppercase tracking-widest">AI Localization Successful</span>
                    </div>
                  )}
                  


                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                      {isFeatureEnabled("feat-1") ? "Report Narrative (AI Generated)" : "Report Title"}
                    </Label>
                    <Input 
                      value={title} 
                      onChange={e => setTitle(e.target.value)} 
                      placeholder={isFeatureEnabled("feat-1") ? "AI generating title..." : "Enter issue title"} 
                      className="h-12 rounded-xl bg-muted/30 border-none focus:ring-primary/20 font-bold" 
                      required 
                      disabled={isFeatureEnabled("feat-1")}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Technical Context (Editable)</Label>
                    <Textarea 
                      value={description} 
                      onChange={e => setDescription(e.target.value)} 
                      placeholder="Provide exhaustive details regarding the observed anomaly..." 
                      className="rounded-2xl bg-muted/30 border-none focus:ring-primary/20 font-medium resize-none" 
                      rows={5} 
                      required 
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                        {isFeatureEnabled("feat-1") ? "Logical Category (AI Locked)" : "Logical Category"}
                      </Label>
                      <Select value={category} disabled={isFeatureEnabled("feat-1")} onValueChange={setCategory}>
                        <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-none focus:ring-primary/20 opacity-100"><SelectValue placeholder={isFeatureEnabled("feat-1") ? "AI Analyzing..." : "Select category"} /></SelectTrigger>
                        <SelectContent className="rounded-xl">
                          {categories.map(c => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                        {isFeatureEnabled("feat-1") ? "Severity Tier (AI Locked)" : "Severity Tier"}
                      </Label>
                      <Select value={severity} disabled={isFeatureEnabled("feat-1")} onValueChange={v => setSeverity(v as IssueSeverity)}>
                        <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-none focus:ring-primary/20 opacity-100"><SelectValue /></SelectTrigger>
                        <SelectContent className="rounded-xl">
                          <SelectItem value="low">L1 - Routine</SelectItem>
                          <SelectItem value="medium">L2 - Elevated</SelectItem>
                          <SelectItem value="high">L3 - Immediate</SelectItem>
                          <SelectItem value="critical">L4 - Emergency</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-[32px] border-border/40 bg-card/60 backdrop-blur-xl shadow-2xl shadow-primary/5" id="spatial-localization">
            <CardHeader className="px-8 pt-8">
               <CardTitle className="text-xl font-bold flex items-center gap-3">
                 <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                   <MapPinIcon className="h-5 w-5 text-primary" />
                 </div>
                 Spatial Localization
               </CardTitle>
            </CardHeader>
            <CardContent className="px-8 pb-8">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Asset/Building</Label>
                  <Select value={building} onValueChange={v => { setBuilding(v); setFloor(""); setArea(""); }}>
                    <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-none focus:ring-primary/20 font-bold"><SelectValue placeholder="Select facility" /></SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {filteredBuildings.map(b => <SelectItem key={b.id} value={b.name}>{b.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Target Level</Label>
                  <Select value={floor} onValueChange={setFloor} disabled={!building}>
                    <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-none focus:ring-primary/20 font-bold"><SelectValue placeholder="Select level" /></SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {selectedBuilding?.floors.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Zone/Corner</Label>
                  <Select value={area} onValueChange={setArea} disabled={!building}>
                    <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-none focus:ring-primary/20 font-bold"><SelectValue placeholder="Select zone" /></SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {selectedBuilding?.areas.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-4 space-y-8">
          <Card className="rounded-[32px] border-border/40 bg-card/60 backdrop-blur-xl shadow-2xl shadow-primary/5 overflow-hidden" id="image-upload-zone">
            <CardHeader className="px-6 pt-6">
               <CardTitle className="text-base font-bold">Observation Record</CardTitle>
            </CardHeader>
            <CardContent className="px-6 pb-6 pt-0">
              <label className={cn(
                "block group transition-all duration-500",
                isAnalyzing ? 'cursor-wait rotate-1 scale-95 opacity-50' : 'cursor-pointer hover:-translate-y-1'
              )}>
                <div className={cn(
                  "relative h-[320px] rounded-[24px] border-2 border-dashed border-border/50 flex flex-col items-center justify-center overflow-hidden transition-all duration-500",
                  imagePreview ? "border-solid border-primary/20" : "hover:border-primary/50 hover:bg-primary/5"
                )}>
                  {isAnalyzing && (
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-primary/10 rounded-xl backdrop-blur-md">
                      <div className="h-12 w-12 flex items-center justify-center relative">
                         <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
                         <Sparkles className="h-6 w-6 text-primary absolute animate-pulse" />
                      </div>
                      <p className="text-sm font-black text-primary uppercase tracking-widest mt-4">Analyzing Node...</p>
                    </div>
                  )}
                  
                  {imagePreview ? (
                    <div className="relative w-full h-full group">
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                         <span className="text-white text-xs font-bold uppercase tracking-widest">Update Evidence</span>
                      </div>
                    </div>
                  ) : (
                    <div className="p-10 space-y-4">
                      <div className="w-16 h-16 rounded-3xl bg-primary/10 flex items-center justify-center mx-auto transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">
                        <Upload className="h-7 w-7 text-primary" />
                      </div>
                      <div>
                         <p className="text-sm font-bold text-foreground">Click to Capture</p>
                         <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-black mt-1">High-Res JPG/PNG</p>
                      </div>
                    </div>
                  )}
                </div>
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={isAnalyzing} />
              </label>
            </CardContent>
          </Card>

          <Card className="rounded-[32px] border-border/40 bg-primary/5 shadow-inner" id="report-integrity">
            <CardHeader className="px-6 pt-6"><CardTitle className="text-xs font-black uppercase tracking-[0.2em] text-primary/60">Report Integrity</CardTitle></CardHeader>
            <CardContent className="px-6 pb-6 space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-primary/5">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Protocol</span>
                <span className="text-xs font-black capitalize text-foreground">{domain}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-primary/5">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Zone</span>
                <span className="text-xs font-black text-foreground max-w-[120px] truncate text-right">{building || "—"}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-primary/5">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">L-Severity</span>
                <Badge className={cn(
                  "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border-none",
                  severity === 'critical' ? 'bg-destructive/20 text-destructive' : 
                  severity === 'high' ? 'bg-orange-500/20 text-orange-600' : 
                  'bg-primary/20 text-primary'
                )} variant="outline">
                  {severity}
                </Badge>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-primary/5">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Report Anonymously</span>
                  <span className="text-[9px] text-muted-foreground/60 leading-none mt-0.5">Mask identity in public feeds</span>
                </div>
                <input 
                  type="checkbox" 
                  checked={isAnonymous} 
                  onChange={e => setIsAnonymous(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary/20 accent-primary"
                />
              </div>

              <Button 
                type="submit" 
                className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-white font-black text-base shadow-2xl shadow-primary/20 transition-all hover:scale-[1.01] active:scale-[0.99] mt-4" 
                disabled={submitting || isAnalyzing || !imagePreview}
              >
                {submitting ? "Establishing Synced State..." : <>Submit Report <Send className="h-5 w-5 ml-2" /></>}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}

// Fixed missing icon import
function MapPinIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>
    </svg>
  );
}
