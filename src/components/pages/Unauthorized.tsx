"use client";

import { Button } from "@/components/ui/button";
import { ArrowLeft, Home } from "lucide-react";
import Link from "next/link";

export default function Unauthorized() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center space-y-8 animate-fade-in">
      <div className="w-24 h-24 rounded-[32px] bg-destructive/10 flex items-center justify-center">
        <div className="text-6xl text-destructive font-black">!</div>
      </div>
      
      <div className="space-y-4 max-w-md">
        <h1 className="text-4xl font-black tracking-tighter text-foreground">Access Violation</h1>
        <p className="text-muted-foreground font-medium text-lg leading-relaxed">
           Your current clearance tier is insufficient to access this governance node. Please contact the administrator for role elevation.
        </p>
      </div>

      <div className="flex gap-4">
        <Button variant="outline" className="h-12 px-8 rounded-xl gap-2 font-black text-xs uppercase tracking-widest" onClick={() => window.history.back()}>
          <ArrowLeft className="h-4 w-4" /> Return to Previous
        </Button>
        <Link href="/">
           <Button className="h-12 px-8 rounded-xl gap-2 font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20">
             <Home className="h-4 w-4" /> Escape to Home
           </Button>
        </Link>
      </div>

      <div className="pt-10 text-[9px] font-black uppercase tracking-[0.5em] text-muted-foreground/30 font-mono">
         Error_Code: 403_ Clearance_Mismatch_Detected
      </div>
    </div>
  );
}
