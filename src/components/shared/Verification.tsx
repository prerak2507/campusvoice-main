"use client";

import { useState } from "react";
import { getIssues, updateIssueStatus, Issue, SEVERITY_COLORS, STATUS_LABELS, STATUS_COLORS } from "@/lib/mock-data";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Camera, CheckCircle, Clock, MapPin, Hammer, ShieldCheck, AlertTriangle, Image as ImageIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { verifyResolutionWithGemini } from "@/lib/vision";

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
  });
};

export function Verification() {
  const { user } = useAuth();
  const [issues, setIssues] = useState<Issue[]>(() => 
    getIssues({}).filter(i => (i.status === "assigned" || i.status === "in_progress") && (!i.assignedStaffId || i.assignedStaffId === user?.id))
  );
  const [proofs, setProofs] = useState<Record<string, string>>({});
  const [verifyingIds, setVerifyingIds] = useState<Record<string, boolean>>({});

  const handleResolve = async (id: string) => {
    if (!proofs[id]) {
      toast.error("Protocol Deviation", { description: "Resolution requires visual verification proof." });
      return;
    }

    const issue = issues.find(i => i.id === id);
    if (!issue) return;

    setVerifyingIds(prev => ({ ...prev, [id]: true }));
    const toastId = toast.loading("Institutional AI verifying resolution proof...");

    try {
      const result = await verifyResolutionWithGemini(issue.imageUrl, proofs[id], issue.title);

      if (!result.success) {
        toast.error("AI Resolution Verification Failed", {
          id: toastId,
          description: result.explanation || "AI detected that the issue is still unresolved or the proof is invalid."
        });
        // Clear failed proof
        setProofs(prev => {
          const updated = { ...prev };
          delete updated[id];
          return updated;
        });
        return;
      }

      updateIssueStatus(id, "resolved", user?.id, user?.name);
      setIssues(prev => prev.filter(i => i.id !== id));
      toast.success("AI RESOLUTION VERIFIED & RESOLVED!", {
        id: toastId,
        description: `Visual inspection score: ${result.confidence}%. ${result.explanation}`
      });
    } catch (e: any) {
      toast.error(e.message || "Visual verification pipeline error.", { id: toastId });
      setProofs(prev => {
        const updated = { ...prev };
        delete updated[id];
        return updated;
      });
    } finally {
      setVerifyingIds(prev => ({ ...prev, [id]: false }));
    }
  };

  return (
    <div className="space-y-10 animate-fade-in max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border/40 pb-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-primary font-black text-[10px] uppercase tracking-widest bg-primary/5 px-3 py-1 rounded-full border border-primary/10">
             <ShieldCheck className="h-3 w-3" /> Field Verification Protocol
          </div>
          <h1 className="text-4xl font-black tracking-tight text-foreground">Task Verification</h1>
          <p className="text-muted-foreground font-medium max-w-lg">
             Submit forensic proof of resolution for assigned maintenance nodes to maintain institutional integrity.
          </p>
        </div>
        
        <div className="bg-muted/20 px-6 py-4 rounded-[28px] border border-border/40 flex items-center gap-4">
           <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <Clock className="h-5 w-5" />
           </div>
           <div>
              <div className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest leading-none">Pending Units</div>
              <div className="text-xl font-black tabular-nums">{issues.length}</div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {issues.length > 0 ? (
          issues.map((issue, idx) => (
            <Card 
              key={issue.id} 
              className="group relative overflow-hidden border-border/40 bg-card/40 backdrop-blur-xl rounded-[32px] transition-all duration-500 hover:shadow-2xl hover:shadow-primary/5 border-l-4 border-l-primary/40"
              style={{ animationDelay: `${idx * 0.1}s` }}
            >
              <CardContent className="p-8">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-10">
                  <div className="flex-1 space-y-6">
                    <div className="flex items-center gap-3">
                      <Badge className={cn("text-[8px] font-black uppercase tracking-widest px-3 py-1 rounded-full border-none", STATUS_COLORS[issue.status])}>
                        {STATUS_LABELS[issue.status]}
                      </Badge>
                      <Badge variant="outline" className={cn("text-[8px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-background/50", SEVERITY_COLORS[issue.severity])}>
                        {issue.severity.toUpperCase()}
                      </Badge>
                    </div>

                    <div>
                      <h3 className="text-2xl font-black tracking-tight text-foreground group-hover:text-primary transition-colors mb-3">
                        {issue.title}
                      </h3>
                      <div className="flex items-center gap-2 p-3 rounded-xl bg-muted/30 border border-border/20 w-fit">
                         <MapPin className="h-3.5 w-3.5 text-primary" />
                         <span className="text-xs font-black uppercase tracking-widest text-muted-foreground">{issue.building} — Level {issue.floor}</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-4 p-4 rounded-2xl bg-primary/5 border border-primary/10">
                       <AlertTriangle className="h-5 w-5 text-primary/60 mt-0.5" />
                       <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                          {issue.description}
                       </p>
                    </div>
                  </div>

                  <div className="w-full lg:w-[320px] space-y-4">
                     <div 
                       className={cn(
                         "aspect-video rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-3 transition-colors cursor-pointer relative overflow-hidden group/upload",
                         proofs[issue.id] ? "border-emerald-500/40 bg-emerald-500/5 shadow-inner" : "border-border/60 bg-muted/10 group-hover:border-primary/40"
                       )}
                     >
                        {proofs[issue.id] ? (
                          <>
                            <img src={proofs[issue.id]} className="absolute inset-0 h-full w-full object-cover" />
                            <div className="absolute inset-0 bg-emerald-900/40 flex items-center justify-center">
                               <CheckCircle className="h-10 w-10 text-white" />
                            </div>
                            <Button 
                              variant="destructive" size="icon" className="absolute top-2 right-2 rounded-full h-8 w-8 z-20 shadow-md" 
                              onClick={(e) => {
                                e.stopPropagation();
                                setProofs(prev => {
                                  const updated = { ...prev };
                                  delete updated[issue.id];
                                  return updated;
                                });
                              }}
                            >
                               <X className="h-4 w-4" />
                            </Button>
                          </>
                        ) : (
                          <label className="w-full h-full flex flex-col items-center justify-center gap-3 cursor-pointer">
                            <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover/upload:opacity-100 transition-opacity" />
                            <Camera className="h-8 w-8 text-muted-foreground group-hover/upload:text-primary transition-colors" />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground group-hover/upload:text-primary">Capture Proof Image</span>
                            <input 
                              type="file" 
                              className="hidden" 
                              accept="image/*" 
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onloadend = async () => {
                                    const compressed = await compressImage(reader.result as string);
                                    setProofs(prev => ({ ...prev, [issue.id]: compressed }));
                                    toast.success("Forensic Evidence Captured", {
                                      description: "Visual proof recorded. Resolution protocol authorized.",
                                      className: "rounded-[24px] border-primary/20 bg-primary/5 font-black uppercase text-[10px]"
                                    });
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }} 
                            />
                          </label>
                        )}
                     </div>

                    <Button 
                      className={cn(
                        "w-full h-14 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-lg transition-all hover:scale-[1.02] flex items-center justify-center gap-2",
                        proofs[issue.id] && !verifyingIds[issue.id] ? "bg-primary hover:bg-primary/90 text-white shadow-primary/20" : "bg-muted text-muted-foreground cursor-not-allowed"
                      )}
                      onClick={() => handleResolve(issue.id)}
                      disabled={!proofs[issue.id] || verifyingIds[issue.id]}
                    >
                      <CheckCircle className="h-4 w-4" /> {verifyingIds[issue.id] ? "Analyzing Resolution..." : "Finalize Verification"}
                    </Button>
                    
                    <p className="text-[9px] font-bold text-center text-muted-foreground/40 px-6">
                       SUBMITTING RESOLUTION PROTOCOL WILL UPDATE THE GLOBAL INCIDENT LEDGER AND REWARD TRUST POINTS.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="py-24 rounded-[40px] border border-dashed border-border/60 bg-muted/5 flex flex-col items-center text-center">
             <div className="w-20 h-20 rounded-[32px] bg-emerald-500/5 flex items-center justify-center mb-6">
                <Hammer className="h-10 w-10 text-emerald-500/20" />
             </div>
             <h3 className="text-2xl font-black text-foreground tracking-tight">Queue Depleted</h3>
             <p className="text-muted-foreground font-medium mt-2">Institutional sector is fully operational. No pending verifications detected.</p>
          </div>
        )}
      </div>
    </div>
  );
}
