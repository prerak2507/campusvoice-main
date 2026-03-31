"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getUsers, updateUser } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Save, User, KeyRound, BellRing, Shield, Fingerprint, Mail, Smartphone, Building, Briefcase, Lock, Sparkles, Activity } from "lucide-react";
import { ROLE_LABELS } from "@/types/roles";
import { cn } from "@/lib/utils";

export function Settings() {
  const { user, changePassword } = useAuth();
  const currentUser = getUsers().find(u => u.id === user?.id);

  const [name, setName] = useState(currentUser?.name || "");
  const [mobile, setMobile] = useState(currentUser?.mobile || "");
  const [saving, setSaving] = useState(false);

  // Password fields
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  if (!currentUser) return null;

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    updateUser(currentUser.id, { name, mobile });
    toast.success("Identity profile synchronized correctly.");
    setSaving(false);
  };

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("Credential mismatch detected.");
      return;
    }
    
    setSaving(true);
    try {
      await changePassword(currentPassword, newPassword);
      toast.success("Security tokens refreshed successfully. Your new cryptographic pass is active.");
      setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
    } catch (error: any) {
      toast.error(error.message || "Failed to update security credentials.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-10 animate-fade-in max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border/40 pb-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-primary font-black text-[10px] uppercase tracking-widest bg-primary/5 px-3 py-1 rounded-full border border-primary/10">
             <Shield className="h-3 w-3" /> Identity & Access Management
          </div>
          <h1 className="text-4xl font-black tracking-tight text-foreground">User Preferences</h1>
          <p className="text-muted-foreground font-medium max-w-lg">
             Configure your institutional persona, security parameters, and notification bandwidth.
          </p>
        </div>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="h-14 bg-muted/20 p-1.5 rounded-[24px] border border-border/40 inline-flex mb-8">
          <TabsTrigger value="profile" className="rounded-[18px] px-8 h-full data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-xl shadow-primary/20 text-xs font-black uppercase tracking-widest transition-all gap-2">
             <User className="h-3.5 w-3.5" /> Identity Node
          </TabsTrigger>
          <TabsTrigger value="security" className="rounded-[18px] px-8 h-full data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-xl shadow-primary/20 text-xs font-black uppercase tracking-widest transition-all gap-2">
             <KeyRound className="h-3.5 w-3.5" /> Security Protocol
          </TabsTrigger>
          <TabsTrigger value="notifications" className="rounded-[18px] px-8 h-full data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-xl shadow-primary/20 text-xs font-black uppercase tracking-widest transition-all gap-2">
             <BellRing className="h-3.5 w-3.5" /> Comm Channels
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Card className="rounded-[32px] border-border/40 bg-card/60 backdrop-blur-xl shadow-2xl shadow-primary/5 overflow-hidden">
            <CardHeader className="p-8 border-b border-border/20">
              <CardTitle className="text-lg font-bold flex items-center gap-3">
                 Institutional Profile
              </CardTitle>
              <CardDescription className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Core Persona Data Matrix</CardDescription>
            </CardHeader>
            <CardContent className="p-8">
              <form onSubmit={handleProfileSave} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 ml-1">Legal Name</Label>
                    <div className="relative group">
                       <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
                       <Input value={name} onChange={e => setName(e.target.value)} required className="h-12 pl-12 rounded-xl bg-muted/30 border-none transition-all focus:ring-primary/20 font-medium" />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 ml-1">Institutional Email</Label>
                    <div className="relative">
                       <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40" />
                       <Input value={currentUser.email} disabled className="h-12 pl-12 rounded-xl bg-muted/10 border-none text-muted-foreground/40 cursor-not-allowed font-medium" />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 ml-1">Functional Role</Label>
                    <div className="relative">
                       <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40" />
                       <Input value={ROLE_LABELS[currentUser.role]} disabled className="h-12 pl-12 rounded-xl bg-muted/10 border-none text-muted-foreground/40 cursor-not-allowed font-medium" />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 ml-1">Mobile Contact</Label>
                    <div className="relative group">
                       <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
                       <Input value={mobile} onChange={e => setMobile(e.target.value)} className="h-12 pl-12 rounded-xl bg-muted/30 border-none transition-all focus:ring-primary/20 font-medium" />
                    </div>
                  </div>
                  {currentUser.department && (
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 ml-1">Academic Unit</Label>
                      <div className="relative text-muted-foreground/40 font-medium bg-muted/10 h-12 flex items-center pl-12 rounded-xl">
                        <Building className="absolute left-4 h-4 w-4 text-muted-foreground/40" />
                        {currentUser.department}
                      </div>
                    </div>
                  )}
                  {currentUser.hostelName && (
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 ml-1">Residential Node</Label>
                      <div className="relative text-muted-foreground/40 font-medium bg-muted/10 h-12 flex items-center pl-12 rounded-xl">
                        <Building className="absolute left-4 h-4 w-4 text-muted-foreground/40" />
                        {currentUser.hostelName}
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={saving} className="h-14 px-10 rounded-[20px] bg-primary hover:bg-primary/90 text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 transition-all hover:scale-[1.02]">
                    {saving ? "SYNCHRONIZING..." : <><Save className="h-4 w-4 mr-2" /> Sync Changes</>}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Card className="rounded-[32px] border-border/40 bg-card/60 backdrop-blur-xl shadow-2xl shadow-primary/5 overflow-hidden">
            <CardHeader className="p-8 border-b border-border/20">
              <CardTitle className="text-lg font-bold">Credential Rotation</CardTitle>
              <CardDescription className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Manage Cryptographic Access</CardDescription>
            </CardHeader>
            <CardContent className="p-8 space-y-10">
              <form onSubmit={handlePasswordSave} className="space-y-6 max-w-md">
                {currentUser.passwordChangedAt && (
                   <div className="p-4 rounded-xl bg-primary/5 border border-primary/10 flex items-center gap-3 mb-4">
                      <Activity className="h-4 w-4 text-primary" />
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-primary">Rotation Frequency</p>
                        <p className="text-[11px] font-bold text-muted-foreground mt-0.5">
                          Last rotated: {new Date(currentUser.passwordChangedAt).toLocaleDateString()}
                        </p>
                      </div>
                   </div>
                )}
                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 ml-1">Current Password</Label>
                  <div className="relative group">
                     <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
                     <Input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} required className="h-12 pl-12 rounded-xl bg-muted/30 border-none transition-all focus:ring-primary/20" />
                  </div>
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 ml-1">New Institutional Token</Label>
                  <div className="relative group">
                     <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
                     <Input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required minLength={8} className="h-12 pl-12 rounded-xl bg-muted/30 border-none transition-all focus:ring-primary/20" />
                  </div>
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 ml-1">Confirm New Token</Label>
                  <div className="relative group">
                     <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
                     <Input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required minLength={8} className="h-12 pl-12 rounded-xl bg-muted/30 border-none transition-all focus:ring-primary/20" />
                  </div>
                </div>
                <Button type="submit" disabled={saving || !currentPassword || !newPassword} className="h-12 w-full rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-widest shadow-xl transition-all">
                  {saving ? "ROTATING..." : "Refresh Security Tokens"}
                </Button>
              </form>

              <div className="pt-8 border-t border-border/20">
                 <div className="flex items-center gap-4 p-6 rounded-2xl bg-primary/5 border border-primary/10">
                    <div className="h-12 w-12 rounded-2xl bg-white dark:bg-slate-900 border border-primary/20 flex items-center justify-center text-primary">
                       <Shield className="h-6 w-6" />
                    </div>
                    <div>
                       <p className="text-xs font-black uppercase tracking-widest text-foreground">Zero-Trust Framework Active</p>
                       <p className="text-[10px] font-medium text-muted-foreground mt-1">Multi-factor authentication and anomaly detection are enforced by campus security policy.</p>
                    </div>
                 </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="animate-in fade-in slide-in-from-bottom-4 duration-500 text-center py-20">
           <div className="max-w-md mx-auto space-y-6">
              <div className="w-20 h-20 rounded-[32px] bg-muted/20 flex items-center justify-center mx-auto mb-6">
                 <BellRing className="h-10 w-10 text-muted-foreground/30" />
              </div>
              <h3 className="text-2xl font-black tracking-tight text-foreground">Channel Configuration</h3>
              <p className="text-muted-foreground text-sm font-medium leading-relaxed">
                 Email and SMS synchronization features are currently under institutional migration. All in-app governance alerts remain active.
              </p>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/5 border border-primary/10 text-[10px] font-black text-primary uppercase tracking-[0.2em]">
                 <Sparkles className="h-3.5 w-3.5" /> Next-Gen Features Coming Soon
              </div>
           </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
