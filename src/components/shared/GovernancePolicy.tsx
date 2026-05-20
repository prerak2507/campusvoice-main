"use client";

import { useState } from "react";
import { getSettings, updateSettings } from "@/lib/mock-data";
import { SystemSettings } from "@/lib/mock-data";
import { Shield, AlertTriangle, Fingerprint, Save, ShieldAlert, Award, FileText } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface GovernancePolicyProps {
  initialTab?: "roles" | "trust" | "policy";
}

export const GovernancePolicy = ({ initialTab = "policy" }: GovernancePolicyProps) => {
  const [settings, setSettings] = useState<SystemSettings>(() => getSettings());
  const [activeTab, setActiveTab] = useState(initialTab);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      updateSettings(settings);
      setIsSaving(false);
      toast.warning("Governance Policy Enforced", {
        description: "Institutional propagation complete. New rules are now active.",
      });
    }, 800);
  };

  const handleChange = (field: keyof SystemSettings, value: number) => {
    setSettings((prev: SystemSettings) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground flex items-center gap-3">
            <ShieldAlert className="w-8 h-8 text-primary" />
            Governance Policy
          </h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium">Configure global trust thresholds, warning severities, and institutional reporting limits.</p>
        </div>
        <Button 
          onClick={handleSave} 
          disabled={isSaving}
          className="gap-2 shadow-sm font-semibold tracking-wide"
        >
          {isSaving ? (
            <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {isSaving ? "Propagating..." : "Enforce Policy"}
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={(v: any) => setActiveTab(v)} className="space-y-6">
        <TabsList className="bg-muted/30 p-1 border border-border/50">
          <TabsTrigger value="policy" className="gap-2 text-xs font-bold uppercase tracking-widest"><ShieldAlert className="w-3.5 h-3.5" /> Institutional Policy</TabsTrigger>
          <TabsTrigger value="roles" className="gap-2 text-xs font-bold uppercase tracking-widest"><Shield className="w-3.5 h-3.5" /> Roles & Permissions</TabsTrigger>
          <TabsTrigger value="trust" className="gap-2 text-xs font-bold uppercase tracking-widest"><Award className="w-3.5 h-3.5" /> Trust & Warnings</TabsTrigger>
        </TabsList>

        <TabsContent value="policy" className="animate-in fade-in slide-in-from-bottom-2 duration-500">
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="border-border/50 shadow-sm bg-card/50 backdrop-blur-xl">
                <CardHeader className="bg-muted/30 border-b border-border/50">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <FileText className="w-5 h-5 text-blue-500" />
                    Reporting Constraints
                  </CardTitle>
                  <CardDescription>Manage flow control and prevent spam submission.</CardDescription>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  <div className="space-y-2">
                    <Label className="text-foreground font-semibold">Monthly Report Quota</Label>
                    <div className="flex gap-4 items-center">
                      <Input type="number" value={settings.monthlyReportLimit} onChange={(e) => handleChange("monthlyReportLimit", parseInt(e.target.value) || 0)} className="w-24" />
                      <span className="text-sm text-muted-foreground">Maximum submissions per user.</span>
                    </div>
                  </div>
                  <Separator />
                  <div className="space-y-2">
                    <Label className="text-foreground font-semibold">Duplicate Window</Label>
                    <div className="flex gap-4 items-center">
                      <Input type="number" value={settings.duplicateWindowHours} onChange={(e) => handleChange("duplicateWindowHours", parseInt(e.target.value) || 0)} className="w-24" />
                      <span className="text-sm text-muted-foreground">Hours before same-spot duplicates allowed.</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/50 shadow-sm bg-card/50 backdrop-blur-xl">
                 <CardHeader className="bg-muted/30 border-b border-border/50">
                   <CardTitle className="flex items-center gap-2 text-lg">System Hardening</CardTitle>
                   <CardDescription>Configure core governance protocols.</CardDescription>
                 </CardHeader>
                 <CardContent className="p-6">
                    <p className="text-sm text-muted-foreground">Global policy enforcement is active. All institutional nodes are synchronized via Firebase Realtime.</p>
                 </CardContent>
              </Card>
           </div>
        </TabsContent>

        <TabsContent value="roles" className="animate-in fade-in slide-in-from-bottom-2 duration-500">
          <Card className="border-border/50 shadow-sm bg-card/50 backdrop-blur-xl">
            <CardHeader>
              <CardTitle>Institutional RBAC Matrix</CardTitle>
              <CardDescription>Roles and permission signatures are immutable in v3.0.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
               <div className="p-6">
                 <p className="text-sm text-muted-foreground">Role definitions (Student, Faculty, Staff, Warden, Admin, Developer) are restricted to core constellation config. Contact System Architect for matrix modification.</p>
               </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trust" className="animate-in fade-in slide-in-from-bottom-2 duration-500">
          <div className="grid grid-cols-1 gap-6">
            <Card className="border-border/50 shadow-sm bg-card/50 backdrop-blur-xl">
              <CardHeader className="bg-muted/30 border-b border-border/50">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Award className="w-5 h-5 text-emerald-500" />
                  Reputation Economics
                </CardTitle>
                <CardDescription>Configure baseline trust and validation thresholds.</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4 max-w-md">
                  <div className="space-y-2">
                    <Label className="text-foreground font-semibold">Starting Trust Capital</Label>
                    <div className="flex gap-4 items-center">
                      <Input type="number" value={settings.trustStartingPoints} onChange={(e) => handleChange("trustStartingPoints", parseInt(e.target.value) || 0)} className="w-24" />
                      <span className="text-sm text-muted-foreground">Points for new users.</span>
                    </div>
                  </div>
                  <Separator />
                  <div className="space-y-2">
                    <Label className="text-foreground font-semibold">Community Review Threshold</Label>
                    <div className="flex gap-4 items-center">
                      <Input type="number" value={settings.communityThreshold} onChange={(e) => handleChange("communityThreshold", parseInt(e.target.value) || 0)} className="w-24" />
                      <span className="text-sm text-muted-foreground">Votes needed for validation.</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50 shadow-sm bg-card/50 backdrop-blur-xl">
              <CardHeader className="bg-red-500/5 dark:bg-red-500/10 border-b border-border/50">
                <CardTitle className="flex items-center gap-2 text-lg text-red-600 dark:text-red-400">
                  <AlertTriangle className="w-5 h-5" />
                  Disciplinary Scaling
                </CardTitle>
                <CardDescription>Warning escalation protocols.</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                 <table className="w-full text-sm text-left">
                    <thead className="bg-muted/20 border-b border-border/50 text-[10px] uppercase font-bold tracking-widest text-muted-foreground">
                      <tr>
                        <th className="px-6 py-2">Warnings</th>
                        <th className="px-6 py-2">Status</th>
                        <th className="px-6 py-2">Consequence</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50">
                      {settings.warningThresholds.map((w, i) => (
                        <tr key={i}>
                          <td className="px-6 py-2 font-mono">{w.warnings}</td>
                          <td className="px-6 py-2 font-semibold text-xs">{w.status}</td>
                          <td className="px-6 py-2 text-xs text-muted-foreground">{w.consequence}</td>
                        </tr>
                      ))}
                    </tbody>
                 </table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
