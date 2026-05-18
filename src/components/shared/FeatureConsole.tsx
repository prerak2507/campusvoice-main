"use client";

import { useState, useEffect } from "react";
import { UserRole } from "@/types/roles";
import { FeatureRelease, getFeatureReleases, toggleFeature, subscribeToStore } from "@/lib/mock-data";
import { ToggleRight, CheckCircle2, XCircle, Rocket, Shield, ShieldAlert, Cpu } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

export const FeatureConsole = () => {
  const [features, setFeatures] = useState<FeatureRelease[]>(() => {
    const all = getFeatureReleases();
    // Deduplicate by title — keep the latest entry
    const seen = new Map<string, FeatureRelease>();
    for (const f of all) {
      seen.set(f.title, f);
    }
    return Array.from(seen.values());
  });

  useEffect(() => {
    return subscribeToStore(() => {
      const all = getFeatureReleases();
      const seen = new Map<string, FeatureRelease>();
      for (const f of all) seen.set(f.title, f);
      setFeatures(Array.from(seen.values()));
    });
  }, []);

  const handleToggle = (id: string, title: string, currentState: boolean) => {
    toggleFeature(id);
    const all = getFeatureReleases();
    const seen = new Map<string, FeatureRelease>();
    for (const f of all) seen.set(f.title, f);
    const uniqueFeatures = Array.from(seen.values());
    console.log("handleToggle:", { id, title, currentState, uniqueFeatures });
    setFeatures(uniqueFeatures);
    
    if (!currentState) {
      toast.success("Protocol Deployed", {
        description: `Feature '${title}' has been successfully allocated to production nodes.`,
        duration: 4000,
      });
    } else {
      toast.error("Protocol Suspended", {
        description: `Feature '${title}' has been unlinked from active nodes.`,
        duration: 4000,
      });
    }
  };

  const roleColors: Partial<Record<UserRole, string>> = {
    student: "bg-blue-100/50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800",
    hosteller: "bg-indigo-100/50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800",
    faculty: "bg-emerald-100/50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
    staff: "bg-amber-100/50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800",
    warden: "bg-purple-100/50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border-purple-200 dark:border-purple-800",
    admin: "bg-red-100/50 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800",
    developer: "bg-slate-100/50 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700"
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground flex items-center gap-3">
            <ToggleRight className="w-8 h-8 text-primary" />
            Protocol Release Console
          </h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium">Manage deployment states for institutional sub-modules and systemic features.</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="px-3 py-1.5 flex items-center gap-2 border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Rocket className="w-4 h-4" />
            <span className="font-semibold">{features.filter(f => f.enabled).length} Active Nodes</span>
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {features.map((feature) => (
          <Card 
            key={feature.id} 
            className={`overflow-hidden transition-all duration-300 border backdrop-blur-xl ${
              feature.enabled 
                ? 'bg-card/50 border-primary/20 shadow-md shadow-primary/5' 
                : 'bg-muted/10 border-border/50 opacity-80'
            }`}
          >
            <CardHeader className={`pb-4 border-b ${feature.enabled ? 'border-primary/10 bg-primary/5' : 'border-border/50 bg-muted/20'}`}>
              <div className="flex justify-between items-start gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {feature.releaseType === 'system' ? (
                      <Cpu className={`w-4 h-4 ${feature.enabled ? 'text-primary' : 'text-muted-foreground'}`} />
                    ) : (
                      <ShieldAlert className={`w-4 h-4 ${feature.enabled ? 'text-primary' : 'text-muted-foreground'}`} />
                    )}
                    <CardTitle className="text-lg leading-tight">{feature.title}</CardTitle>
                  </div>
                  <Badge variant="outline" className="text-[10px] uppercase tracking-wider font-semibold border-border/50 mt-1">
                    {feature.releaseType} Scope
                  </Badge>
                </div>
                <Switch 
                  checked={feature.enabled} 
                  onCheckedChange={() => handleToggle(feature.id || feature.title, feature.title, feature.enabled)}
                  className="data-[state=checked]:bg-primary"
                />
              </div>
            </CardHeader>
            <CardContent className="p-5 space-y-4">
              <p className="text-sm text-foreground/80 leading-relaxed min-h-[40px]">
                {feature.description}
              </p>
              
              <div className="space-y-3 pt-2">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Permitted Sub-Nodes</p>
                  <div className="flex flex-wrap gap-1.5">
                    {(feature.targetRoles || []).map((role: UserRole) => (
                      <Badge key={role} variant="outline" className={`capitalize shadow-sm border ${roleColors[role]}`}>
                        <Shield className="w-3 h-3 mr-1 opacity-50" />
                        {role}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-border/50">
                   <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                      <CheckCircle2 className={`w-3.5 h-3.5 ${feature.enabled ? 'text-emerald-500' : 'text-muted-foreground'}`} />
                      {feature.enabled ? 'Online' : 'Offline'}
                   </div>
                   <div className="text-xs text-muted-foreground font-mono opacity-60">
                     v1.0.{feature.id.replace(/\D/g, '')}
                   </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
