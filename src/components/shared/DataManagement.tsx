"use client";

import { useState, useRef } from "react";
import { getCompleteState, restoreCompleteState } from "@/lib/mock-data";
import { Download, Upload, Database, RefreshCw, FileJson, AlertCircle, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export const DataManagement = () => {
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    setIsExporting(true);
    setTimeout(() => {
      const state = getCompleteState();
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `campusvoice_backup_${new Date().toISOString().split("T")[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);
      setIsExporting(false);
      toast.success("Institutional Data Exported", {
        description: "Your campus core state has been serialized and downloaded.",
      });
    }, 1200);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".json")) {
      toast.error("Invalid File Type", {
        description: "Please upload a valid .json Institutional Backup file.",
      });
      return;
    }

    setIsImporting(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        setTimeout(() => {
          const success = restoreCompleteState(data);
          if (success) {
            toast.success("State Restored Successfully", {
              description: "The platform is rebooting to synchronize with the new institutional ledger.",
            });
          } else {
            setIsImporting(false);
            toast.error("Restoration Failed", {
              description: "The JSON structure is incompatible with Protocol v3.0.",
            });
          }
        }, 1500);
      } catch (err) {
        setIsImporting(false);
        toast.error("Parsing Exception", {
          description: "Corrupt JSON payload detected. Verification failed.",
        });
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-foreground flex items-center gap-3">
          <Database className="w-8 h-8 text-primary" />
          Institutional Data Sync
        </h1>
        <p className="text-muted-foreground mt-1 text-sm font-medium">Manage cross-device state portability and protocol-level backups.</p>
      </div>

      <Alert variant="destructive" className="bg-amber-50 dark:bg-amber-950/20 border-amber-500/50 text-amber-800 dark:text-amber-400">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle className="font-bold">Protocol Warning</AlertTitle>
        <AlertDescription className="text-xs">
          Importing a data payload will completely overwrite your existing local state. This action is irreversible once the ledger is committed.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Export Card */}
        <Card className="border-border/50 shadow-sm bg-card/50 backdrop-blur-xl group hover:border-primary/30 transition-all duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="w-5 h-5 text-blue-500" />
              Backup Ledger
            </CardTitle>
            <CardDescription>Export your entire campus ecosystem to a portable JSON asset.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 rounded-2xl bg-muted/30 border border-border/40 space-y-3">
              <div className="flex justify-between items-center text-xs font-mono text-muted-foreground uppercase tracking-widest">
                <span>Core Objects</span>
                <span>Included</span>
              </div>
              {[
                "User Profiles & Trust Capital",
                "Community Issues & Evidence",
                "Disciplinary Warnings",
                "Audit Trails",
                "Governance Policies"
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-sm font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  {item}
                </div>
              ))}
            </div>
          </CardContent>
          <CardFooter>
            <Button 
              onClick={handleExport} 
              disabled={isExporting || isImporting}
              className="w-full gap-2 py-6 rounded-2xl text-lg font-bold transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              {isExporting ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" /> 
                  Serializing...
                </>
              ) : (
                <>
                  <FileJson className="w-5 h-5" />
                  Export Campus.json
                </>
              )}
            </Button>
          </CardFooter>
        </Card>

        {/* Import Card */}
        <Card className="border-border/50 shadow-sm bg-card/50 backdrop-blur-xl group hover:border-primary/30 transition-all duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="w-5 h-5 text-purple-500" />
              Restore Ledger
            </CardTitle>
            <CardDescription>Restore a previously exported backup to this environment.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-border/50 rounded-2xl bg-muted/5 group-hover:bg-muted/10 transition-colors">
            <div className="w-16 h-16 rounded-full bg-primary/5 flex items-center justify-center mb-4">
              <Upload className="w-8 h-8 text-primary/40 group-hover:animate-bounce" />
            </div>
            <p className="text-sm text-center text-muted-foreground font-medium max-w-[200px]">
              Drag and drop your <span className="text-foreground">campus.json</span> here or click to browse.
            </p>
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden" 
              accept=".json"
            />
          </CardContent>
          <CardFooter>
            <Button 
              onClick={handleImportClick}
              disabled={isExporting || isImporting}
              variant="outline"
              className="w-full gap-2 py-6 rounded-2xl text-lg font-bold border-border group-hover:border-primary/50 group-hover:bg-primary/5 transition-all"
            >
              {isImporting ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin text-primary" />
                  Synchronizing...
                </>
              ) : (
                <>
                  <Database className="w-5 h-5" />
                  Upload Backup
                </>
              )}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};
