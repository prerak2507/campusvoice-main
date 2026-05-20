"use client";

import { useState, useEffect } from "react";
import { Terminal, HardDrive, Cpu, Network, Zap, Settings, Activity, Server, ActivitySquare, UserPlus, ShieldCheck, ToggleRight, Database, Globe, Lock, Wrench, Eye, Bug } from "lucide-react";
import { getSettings, updateSettings, subscribeToStore, resetData, enforceGlobalPolicy, addUser, deleteUser } from "@/lib/mock-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { toast } from "sonner";

interface SystemTerminalProps {
  mode?: "telemetry" | "access" | "structure";
}

export const SystemTerminal = ({ mode = "telemetry" }: SystemTerminalProps) => {
  const [, setTick] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [cpuUsage, setCpuUsage] = useState(24);
  const [memUsage, setMemUsage] = useState(45);
  const [netTraffic, setNetTraffic] = useState(12);
  const [delegates, setDelegates] = useState<{id?: string, name: string, role: string, status: string}[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newDelegate, setNewDelegate] = useState({ name: "", role: "Root Admin", status: "Active" });

  useEffect(() => {
    if (mode === "access") {
      const loadAdmins = () => {
        const { getUsers } = require("@/lib/mock-data");
        const users = getUsers().filter((u: any) => u.role === "admin" || u.role === "developer");
        setDelegates(users.map((u: any) => ({
          id: u.id,
          name: u.name,
          role: u.role === "developer" ? "Superuser" : "Root Admin",
          status: u.accountStatus === "active" ? "Active" : "Locked"
        })));
      };
      loadAdmins();
      const { subscribeToStore } = require("@/lib/mock-data");
      const unsub = subscribeToStore(loadAdmins);
      return () => unsub();
    }
  }, [mode]);

  // Simulate live telemetry
  useEffect(() => {
    if (mode !== "telemetry") return;

    const syncLogs = () => {
      const { getAuditLogs } = require("@/lib/mock-data");
      const audit = getAuditLogs().slice(0, 15).reverse();
      const formattedLogs = audit.map((log: any) => 
        `> [${new Date(log.timestamp).toISOString().split('T')[1].split('.')[0]}] [${log.action.toUpperCase()}] ${log.actorName} (${log.actorRole}) on ${log.targetEntity}: ${log.details}`
      );
      
      const sysLogs = [
        "> CampusVoice OS v3.0.0 initializing...",
        "> Establishing secure connection to Next.js host bridge...",
        "> Hydration complete. React Fiber tree synchronized.",
        "> OK Firebase Realtime Socket connected [wss://db.campusvoice.app]",
        "> Loading cryptographic institutional ledgers...",
        "> Ready. Structural constraints active.",
        ""
      ];

      setLogs([...sysLogs, ...formattedLogs].slice(-25));
    };

    syncLogs();
    const { subscribeToStore } = require("@/lib/mock-data");
    const unsub = subscribeToStore(syncLogs);
    
    const intervalId = setInterval(() => {
      setCpuUsage(c => Math.min(100, Math.max(0, c + (Math.random() * 10 - 5))));
      setMemUsage(m => Math.min(100, Math.max(0, m + (Math.random() * 6 - 3))));
      setNetTraffic(n => Math.min(100, Math.max(0, n + (Math.random() * 20 - 10))));
    }, 2000);

    return () => {
      clearInterval(intervalId);
      unsub();
    };
  }, [mode]);

  useEffect(() => {
    return subscribeToStore(() => setTick(t => t + 1));
  }, []);

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto font-mono">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground flex items-center gap-3 font-sans">
            {mode === "telemetry" && <Terminal className="w-8 h-8 text-primary" />}
            {mode === "access" && <Lock className="w-8 h-8 text-amber-500" />}
            {mode === "structure" && <Wrench className="w-8 h-8 text-blue-500" />}
            {mode === "telemetry" ? "System Terminal" : mode === "access" ? "Access Orchestrator" : "Structural Settings"}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium font-sans">
            {mode === "telemetry" && "Low-level infrastructure orchestration and live telemetry."}
            {mode === "access" && "Identify and manage administrative privileges and developer credentials."}
            {mode === "structure" && "Configure core framework constants and environment-level toggles."}
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="px-3 py-1.5 flex items-center gap-2 border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-sans">
            <ActivitySquare className="w-4 h-4" />
            <span className="font-semibold">NODE: ONLINE</span>
          </Badge>
        </div>
      </div>

      {mode === "telemetry" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Hardware Telemetry */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="border-border/50 shadow-sm bg-card/50 backdrop-blur-xl">
              <CardHeader className="bg-muted/30 pb-4 border-b border-border/50 p-4">
                <CardTitle className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-muted-foreground">
                  <Server className="w-4 h-4" /> Edge Node Status
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="flex items-center gap-2"><Cpu className="w-3.5 h-3.5 text-blue-500" /> CPU Core Utilization</span>
                    <span>{cpuUsage.toFixed(1)}%</span>
                  </div>
                  <Progress value={cpuUsage} className="h-2 bg-blue-500/20" />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="flex items-center gap-2"><HardDrive className="w-3.5 h-3.5 text-purple-500" /> Memory Allocation</span>
                    <span>{memUsage.toFixed(1)}%</span>
                  </div>
                  <Progress value={memUsage} className="h-2 bg-purple-500/20" />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="flex items-center gap-2"><Network className="w-3.5 h-3.5 text-emerald-500" /> Network Throughput</span>
                    <span>{netTraffic.toFixed(1)} Mbps</span>
                  </div>
                  <Progress value={netTraffic} className="h-2 bg-emerald-500/20" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50 shadow-sm bg-card/50 backdrop-blur-xl">
              <CardHeader className="bg-muted/30 pb-4 border-b border-border/50 p-4">
                <CardTitle className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-muted-foreground">
                  <Settings className="w-4 h-4" /> Subsystem Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-3 text-xs">
                <div className="flex justify-between items-center py-1 border-b border-border/30">
                  <span className="text-muted-foreground">Environment</span>
                  <span className="text-primary font-bold">PRODUCTION</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-border/30">
                  <span className="text-muted-foreground">Auth Strategy</span>
                  <span className="text-foreground">JWT Stateless</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-border/30">
                  <span className="text-muted-foreground">Vision AI Model</span>
                  <span className="text-foreground">Gemini-3.1-Pro-High</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-border/30">
                  <span className="text-muted-foreground">React Framework</span>
                  <span className="text-foreground">Next.js 15 (Turbopack)</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Console Output */}
          <Card className="lg:col-span-2 border-border/50 shadow-sm overflow-hidden bg-slate-950 dark:bg-[#0a0f18] text-emerald-400 tracking-wider flex flex-col h-[500px]">
            <div className="bg-slate-900 border-b border-slate-800 p-2 flex items-center gap-4 text-xs font-semibold text-slate-400">
              <div className="flex gap-1.5 ml-2">
                <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-amber-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
              </div>
              <span className="flex items-center gap-2"><Zap className="w-3.5 h-3.5" /> ROOT_SHELL@campusvoice-prod</span>
            </div>
            <div className="p-4 flex-1 overflow-y-auto space-y-1 text-sm font-medium">
              {logs.map((log, i) => (
                <div key={i} className={`${
                  log.includes('WARN') || log.includes('UPDATE') || log.includes('ESCALATE') ? 'text-amber-400' : 
                  log.includes('SEC') || log.includes('DELETE') || log.includes('REJECT') ? 'text-red-400' : 
                  log.includes('OK') || log.includes('RESOLVE') || log.includes('VERIFY') ? 'text-emerald-300' : 
                  log.includes('CREATE') || log.includes('SUBMIT') ? 'text-blue-300' : ''
                }`}>
                  {log}
                </div>
              ))}
              <div className="flex items-center gap-2 mt-4">
                <span className="text-emerald-500 font-bold">$</span>
                <span className="w-2 h-4 bg-emerald-500 animate-pulse"></span>
              </div>
            </div>
          </Card>
        </div>
      ) : mode === "access" ? (
        <Card className="border-border/50 shadow-sm bg-card/50 backdrop-blur-xl font-sans overflow-hidden">
          <CardHeader className="bg-muted/30 border-b border-border/50 p-6">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-lg font-bold">Privileged Identities</CardTitle>
                <CardDescription>Review and manage root-level access credentials.</CardDescription>
              </div>
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-2 bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 rounded-xl px-6">
                    <UserPlus className="w-4 h-4" /> Add Delegate
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md bg-card/95 backdrop-blur-2xl border-primary/20 rounded-[32px] overflow-hidden">
                  <DialogHeader>
                    <DialogTitle className="text-2xl font-black">Provision New Delegate</DialogTitle>
                    <DialogDescription className="font-semibold text-muted-foreground">
                      Assign root-level system privileges to a new principal.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-6 py-8">
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Principal Name</Label>
                      <Input 
                        placeholder="Full Identity Name" 
                        className="bg-muted/30 border-none h-14 rounded-2xl font-bold px-6 focus-visible:ring-primary/20"
                        value={newDelegate.name}
                        onChange={(e) => setNewDelegate({...newDelegate, name: e.target.value})}
                      />
                    </div>
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">System Role</Label>
                      <select 
                        className="w-full bg-muted/30 border-none h-14 rounded-2xl font-bold px-6 focus:outline-none appearance-none"
                        value={newDelegate.role}
                        onChange={(e) => setNewDelegate({...newDelegate, role: e.target.value})}
                      >
                        <option value="Superuser">Superuser</option>
                        <option value="Auditor">System Auditor</option>
                        <option value="Ops Lead">Operations Lead</option>
                        <option value="Proxy">Service Proxy</option>
                      </select>
                    </div>
                  </div>
                  <DialogFooter className="sm:justify-start gap-4">
                    <Button 
                      className="flex-1 h-14 rounded-2xl font-black text-sm uppercase tracking-widest bg-primary text-white shadow-xl shadow-primary/20 transition-all hover:scale-[1.02]"
                      onClick={() => {
                        if (!newDelegate.name) {
                          toast.error("Handshake Failed", { description: "Principal name required for cryptographic signature." });
                          return;
                        }
                        const sysRole: any = newDelegate.role === "Superuser" ? "developer" : "admin";
                        addUser({
                          name: newDelegate.name,
                          email: `${newDelegate.name.toLowerCase().replace(/\s+/g, '')}@admin.campus`,
                          role: sysRole,
                          password: `${newDelegate.name.toLowerCase().replace(/\s+/g, '')}_root`
                        });
                        setIsAddDialogOpen(false);
                        setNewDelegate({ name: "", role: "Root Admin", status: "Active" });
                        toast.success("Identity Provisioned", {
                          description: `${newDelegate.name} granted ${sysRole} privileges.`,
                          className: "rounded-2xl font-bold"
                        });
                      }}
                    >
                      Establish Connection
                    </Button>
                    <Button variant="outline" className="h-14 rounded-2xl font-black text-sm uppercase tracking-widest border-border/60" onClick={() => setIsAddDialogOpen(false)}>
                      Cancel
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-[10px] uppercase tracking-widest text-muted-foreground bg-muted/20 border-b border-border/30">
                  <tr>
                    <th className="px-6 py-3 font-bold">Principal</th>
                    <th className="px-6 py-3 font-bold">System Role</th>
                    <th className="px-6 py-3 font-bold">Handshake</th>
                    <th className="px-6 py-3 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/30">
                  {delegates.map((user, i) => (
                    <tr key={i} className="hover:bg-muted/10 transition-colors">
                      <td className="px-6 py-4 font-semibold">{user.name}</td>
                      <td className="px-6 py-4">
                        <Badge variant="outline" className="text-[10px] bg-primary/5">{user.role}</Badge>
                      </td>
                      <td className="px-6 py-4">
                        <span className="flex items-center gap-2 text-xs opacity-70">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> {user.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-red-500 hover:text-red-600 hover:bg-red-500/10 h-7 text-[10px] uppercase font-bold"
                          onClick={() => {
                            if (user.id) {
                              deleteUser(user.id);
                              toast.warning("Access Revoked", { description: `Credentials for ${user.name} have been purged.` });
                            } else {
                              toast.error("Cannot revoke a hardcoded system identity.");
                            }
                          }}
                        >
                          Revoke
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-sans">
            {[
               { id: "realtimeProtocol", title: "Realtime Protocol", desc: "Enable live hydration for institutional nodes.", icon: Activity },
               { id: "visionAI", title: "Vision AI Analysis", desc: "Automated image safety and metadata extraction.", icon: Eye },
               { id: "geofenceEnforcement", title: "Geofence Enforcement", desc: "Strict boundary validation for report geo-nodes.", icon: Globe },
               { id: "productionDebugging", title: "Production Debugging", desc: "Expose verbose traces for Next.js server actions.", icon: Bug },
               { id: "realtimeSocket", title: "Realtime Socket", desc: "WSS connection to the Firebase realtime engine.", icon: Database },
               { id: "protocolHardening", title: "Protocol Hardening", desc: "Cryptographic validation for role-based requests.", icon: Lock },
            ].map((item, i) => (
              <Card key={i} className="border-border/50 shadow-sm transition-all hover:border-primary/50 group bg-card/50">
                <CardContent className="p-6">
                   <div className="flex justify-between items-start mb-4">
                     <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-all">
                       <item.icon className="w-5 h-5" />
                     </div>
                     <Switch 
                       checked={(getSettings() as any)[item.id]} 
                       onCheckedChange={(checked) => {
                         updateSettings({ [item.id]: checked });
                         toast.success(`${item.title} Updated`, {
                           description: `System protocol '${item.id}' state synchronized to: ${checked ? 'ACTIVE' : 'INACTIVE'}`,
                           className: "rounded-[20px] font-bold"
                         });
                       }}
                     />
                   </div>
                   <h3 className="font-bold text-foreground mb-1">{item.title}</h3>
                   <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="border-border/50 shadow-sm bg-card/50 backdrop-blur-xl font-sans overflow-hidden">
            <CardHeader className="bg-muted/30 border-b border-border/50 p-6">
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <Globe className="w-5 h-5 text-primary" /> Institutional Identity & Branding
              </CardTitle>
              <CardDescription>Configure global structural parameters that define the platform's presence.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="space-y-3">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Campus Instance Name</Label>
                   <Input 
                     value={getSettings().campusName}
                     onChange={(e) => {
                       updateSettings({ campusName: e.target.value });
                       toast.success("Identity Updated", { description: "Institutional node name synchronized." });
                     }}
                     className="bg-muted/30 border-none h-12 rounded-xl font-bold px-4 focus-visible:ring-primary/20"
                   />
                 </div>
                 <div className="space-y-3">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Primary Brand Hex</Label>
                   <div className="flex gap-2">
                     <Input 
                       value={getSettings().primaryColor}
                       onChange={(e) => updateSettings({ primaryColor: e.target.value })}
                       className="bg-muted/30 border-none h-12 rounded-xl font-mono font-bold px-4 focus-visible:ring-primary/20"
                     />
                     <div className="h-12 w-12 rounded-xl border border-border shadow-inner shrink-0" style={{ backgroundColor: getSettings().primaryColor }} />
                   </div>
                 </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-red-500/10 rounded-2xl border border-red-500/20">
                 <div className="space-y-1">
                    <h4 className="font-bold text-red-600 flex items-center gap-2">
                       <ShieldCheck className="h-4 w-4" /> Global Maintenance Lock
                    </h4>
                    <p className="text-[10px] text-red-600/60 font-bold uppercase tracking-widest leading-relaxed">
                       Restrict write access to all non-privileged identities. <br /> Use only during critical infrastructure migration.
                    </p>
                 </div>
                 <Switch 
                   checked={getSettings().maintenanceMode}
                   onCheckedChange={(checked) => {
                     updateSettings({ maintenanceMode: checked });
                     toast.warning(`Maintenance Protocol ${checked ? 'ENGAGED' : 'DISENGAGED'}`);
                   }}
                 />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pt-4">
                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Student Limit</Label>
                  <div className="relative">
                    <Input 
                      type="number" 
                      value={getSettings().roleReportLimits.student} 
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        updateSettings({ roleReportLimits: { ...getSettings().roleReportLimits, student: parseInt(e.target.value) || 0 } });
                        if (parseInt(e.target.value)) toast.info("Report Limit Adjusted", { description: `Student report bandwidth reallocated.` });
                      }}
                      className="bg-muted/30 border-none font-black h-12 rounded-xl"
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Hosteller Limit</Label>
                  <div className="relative">
                    <Input 
                      type="number" 
                      value={getSettings().roleReportLimits.hosteller} 
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        updateSettings({ roleReportLimits: { ...getSettings().roleReportLimits, hosteller: parseInt(e.target.value) || 0 } });
                        if (parseInt(e.target.value)) toast.info("Report Limit Adjusted", { description: `Hosteller report bandwidth reallocated.` });
                      }}
                      className="bg-muted/30 border-none font-black h-12 rounded-xl"
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Faculty Limit</Label>
                  <div className="relative">
                    <Input 
                      type="number" 
                      value={getSettings().roleReportLimits.faculty} 
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        updateSettings({ roleReportLimits: { ...getSettings().roleReportLimits, faculty: parseInt(e.target.value) || 0 } });
                        if (parseInt(e.target.value)) toast.info("Report Limit Adjusted", { description: `Faculty report bandwidth reallocated.` });
                      }}
                      className="bg-muted/30 border-none font-black h-12 rounded-xl"
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Student Threshold (Upvotes)</Label>
                  <div className="relative">
                    <Input 
                      type="number" 
                      value={getSettings().studentThreshold}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        updateSettings({ studentThreshold: parseInt(e.target.value) || 0 });
                        toast.info("Escalation Parameter Sync", { description: "Threshold updated for auto-staff allocation." });
                      }}
                      className="bg-muted/30 border-none font-black h-12 rounded-xl text-primary"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="bg-primary/5 p-4 border-t border-primary/10 flex flex-col md:flex-row justify-between items-center gap-4">
               <div className="flex items-center gap-3">
                 <Zap className="w-4 h-4 text-primary animate-pulse" />
                 <p className="text-[10px] font-bold text-primary/60 uppercase tracking-widest leading-relaxed">Real-time governance state propagation active. <br /> All institutional nodes synchronized.</p>
               </div>
               <Button 
                onClick={async () => {
                  const confirmed = confirm(`Enforce policy globally? This will reset all current users according to institutional role-based quotas.`);
                  if (confirmed) {
                    await enforceGlobalPolicy();
                    toast.warning("Policy Enforcement Warned & Applied", {
                      description: `Role-based report quotas propagated to all registered identities.`,
                      className: "rounded-[20px] font-bold"
                    });
                  }
                }}
                className="rounded-xl px-10 h-14 font-black uppercase tracking-widest bg-emerald-600 hover:bg-emerald-700 shadow-xl shadow-emerald-600/20 text-white"
               >
                 Enforce Policy Globally
               </Button>
            </CardFooter>
          </Card>

        </div>
      )}
    </div>
  );
};
