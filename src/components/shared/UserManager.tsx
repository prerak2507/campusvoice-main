"use client";

import { useState, useEffect, useRef } from "react";
import { UserProfile, UserRole, ROLE_LABELS } from "@/types/roles";
import { getUsers, updateUser, addUser, subscribeToStore, deleteUser, resetUserAccountData } from "@/lib/mock-data";
import { useAuth } from "@/contexts/AuthContext";
import { Search, UserCheck, Shield, ShieldOff, Lock, Unlock, Users, Key, MoreVertical, Plus, Upload, UserPlus, Eye, EyeOff, RotateCcw, Trash2, UserX } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const UserManager = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "all">("all");
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);
  
  // Add User State
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserRole, setNewUserRole] = useState<UserRole>("student");
  const [newUserPassword, setNewUserPassword] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset Password State
  const [isResetPwdOpen, setIsResetPwdOpen] = useState(false);
  const [resetPwdUser, setResetPwdUser] = useState<UserProfile | null>(null);
  const [resetPwdValue, setResetPwdValue] = useState("");

  const loadUsers = () => {
    setUsers(getUsers());
  };

  useEffect(() => {
    loadUsers();
    const unsubscribe = subscribeToStore(loadUsers);
    return () => unsubscribe();
  }, []);

  const filteredUsers = users.filter((u) => {
    const matchesSearch = 
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      u.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const handleStatusToggle = (userId: string, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "suspended" : "active";
    updateUser(userId, { accountStatus: newStatus as any });
    toast(newStatus === 'suspended' ? 'Account Locked' : 'Account Restored', {
      description: `Account has been ${newStatus === 'suspended' ? 'locked — user cannot login' : 'unlocked — access restored'}.`,
    });
  };

  const handleRoleChange = (newRole: UserRole) => {
    if (selectedUser) {
      updateUser(selectedUser.id, { role: newRole });
      setIsRoleDialogOpen(false);
      toast.success("Role Updated", { description: `${selectedUser.name} is now a ${ROLE_LABELS[newRole]}.` });
      setSelectedUser(null);
    }
  };

  const handleResetPassword = () => {
    if (!resetPwdUser) return;
    const newPwd = resetPwdValue.trim() || `${resetPwdUser.name.toLowerCase().replace(/\s+/g, '')}_2026`;
    updateUser(resetPwdUser.id, { password: newPwd, passwordChangedAt: new Date().toISOString() });
    toast.success("Password Reset", { description: `${resetPwdUser.name}'s password has been updated.` });
    setIsResetPwdOpen(false);
    setResetPwdUser(null);
    setResetPwdValue("");
  };

  const handleAddUser = () => {
    if (!newUserName.trim() || !newUserEmail.trim()) {
      toast.error("Missing Information", { description: "Please provide a name and email." });
      return;
    }
    const existingUser = getUsers().find(u => u.email.toLowerCase() === newUserEmail.trim().toLowerCase());
    if (existingUser) {
      updateUser(existingUser.id, { 
        name: newUserName.trim(), 
        role: newUserRole,
        password: newUserPassword.trim() || undefined
      });
      toast.success("Identity Updated", { description: `${newUserName}'s role updated to ${ROLE_LABELS[newUserRole]}.` });
    } else {
      addUser({
        name: newUserName.trim(),
        email: newUserEmail.trim(),
        role: newUserRole,
        password: newUserPassword.trim() || undefined
      });
      toast.success("User Created", { description: `${newUserName} registered as ${ROLE_LABELS[newUserRole]}. Password: ${newUserPassword.trim() || newUserName.trim().toLowerCase().replace(/\s+/g, '') + '_2026'}` });
    }
    setNewUserName("");
    setNewUserEmail("");
    setNewUserPassword("");
    setNewUserRole("student");
    setIsAddUserOpen(false);
  };

  // Edit Stats State
  const [isEditStatsOpen, setIsEditStatsOpen] = useState(false);
  const [editStatsUser, setEditStatsUser] = useState<UserProfile | null>(null);
  const [editTrust, setEditTrust] = useState(0);
  const [editLimit, setEditLimit] = useState(0);

  const handleUpdateStats = () => {
    if (!editStatsUser) return;
    updateUser(editStatsUser.id, { 
      trustPoints: editTrust, 
      monthlyReportLimit: editLimit 
    });
    toast.success("Identity Reconfigured", { 
      description: `Updated trust points and report quotas for ${editStatsUser.name}.` 
    });
    setIsEditStatsOpen(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const lines = text.split("\n").filter(line => line.trim().length > 0);
        let addedCount = 0;
        
        for(let i = 1; i < lines.length; i++) {
            const [name, email, role] = lines[i].split(",").map(s => s.trim());
            if (name && email && role) {
                const cleanRole = role.toLowerCase() as UserRole;
                if (currentUser?.role === 'admin' && (cleanRole === 'developer' || cleanRole === 'admin')) continue;
                
                const existingUser = getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
                if (existingUser) {
                  updateUser(existingUser.id, { name, role: cleanRole });
                } else {
                  addUser({ name, email, role: cleanRole });
                }
                addedCount++;
            }
        }
        toast.success("CSV Import Complete", { description: `Successfully imported ${addedCount} identities.` });
      } catch (err) {
        toast.error("Import Failed", { description: "Could not parse the CSV file. Please ensure Name,Email,Role format." });
      }
      if (fileInputRef.current) fileInputRef.current.value = "";
    };
    reader.readAsText(file);
  };

  const roleColors: Partial<Record<UserRole, string>> = {
    student: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800",
    hosteller: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800",
    faculty: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
    staff: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800",
    warden: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border-purple-200 dark:border-purple-800",
    admin: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800",
    developer: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700"
  };

  // Admin cannot assign admin or developer
  const ASSIGNABLE_ROLES: UserRole[] = currentUser?.role === 'admin' 
    ? ["student", "hosteller", "faculty", "staff", "warden"]
    : ["student", "hosteller", "faculty", "staff", "warden", "admin", "developer"];
  
  const FILTER_ROLES: UserRole[] = ["student", "hosteller", "faculty", "staff", "warden", "admin", "developer"];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground">Identity Management</h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium">Control institutional access, credentials, and role assignments.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Badge variant="outline" className="px-4 py-2 flex items-center gap-2 border-primary/20 bg-primary/5 text-primary rounded-xl">
            <Users className="w-4 h-4" />
            <span className="font-semibold">{users.length} Total Users</span>
          </Badge>
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2 rounded-xl" onClick={() => fileInputRef.current?.click()}>
              <Upload className="w-4 h-4" /> CSV Import
            </Button>
            <input 
              type="file" 
              accept=".csv" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
              className="hidden" 
            />
            <Button className="gap-2 rounded-xl bg-primary" onClick={() => setIsAddUserOpen(true)}>
              <UserPlus className="w-4 h-4" /> Add Identity
            </Button>
          </div>
        </div>
      </div>

      <Card className="border-border/50 shadow-sm overflow-hidden bg-card/50 backdrop-blur-xl">
        <CardHeader className="bg-muted/30 pb-4 border-b border-border/50">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search by name or email..." 
                className="pl-9 bg-background/50 border-border/50 focus-visible:ring-primary/20"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-2 w-full md:w-auto items-center">
              {(["all", ...FILTER_ROLES] as const).map((role) => {
                if (currentUser?.role === 'admin' && role === 'developer') return null;
                return (
                  <Badge
                    key={role}
                    variant="outline"
                    className={`cursor-pointer transition-colors hover:bg-muted ${roleFilter === role ? "bg-primary text-primary-foreground hover:bg-primary/90 border-transparent shadow-sm" : "border-border/50 text-muted-foreground"}`}
                    onClick={() => setRoleFilter(role as any)}
                  >
                    {role === "all" ? "All" : ROLE_LABELS[role as UserRole] || role}
                  </Badge>
                );
              })}
              {/* Toggle passwords visibility */}
              <Button 
                variant="ghost" 
                size="sm" 
                className="gap-1.5 text-xs ml-2 h-7"
                onClick={() => setShowPasswords(!showPasswords)}
              >
                {showPasswords ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showPasswords ? "Hide" : "Show"} Passwords
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/20 border-b border-border/50">
                <tr>
                  <th className="px-6 py-4 font-semibold">User Details</th>
                  <th className="px-6 py-4 font-semibold">Role & Access</th>
                  <th className="px-6 py-4 font-semibold">Password</th>
                  <th className="px-6 py-4 font-semibold">Trust Score</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {filteredUsers.map((u) => {
                  const canModify = !(currentUser?.role === 'admin' && (u.role === 'developer' || u.role === 'admin' && u.id !== currentUser?.id));

                  return (
                    <tr key={u.id} className="hover:bg-muted/10 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 shrink-0 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold shadow-sm border border-primary/20">
                            {u.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-semibold text-foreground group-hover:text-primary transition-colors">{u.name}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant="outline" className={`shrink-0 border shadow-sm ${roleColors[u.role]}`}>
                          <Shield className="w-3 h-3 mr-1" />
                          {ROLE_LABELS[u.role as UserRole] || u.role}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <code className="text-xs font-mono bg-muted/30 px-2 py-1 rounded border border-border/50">
                          {showPasswords ? (u.password || "demo123") : "••••••••"}
                        </code>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-16 bg-muted rounded-full overflow-hidden">
                            <div 
                              className={`h-full ${(u.trustPoints || 0) >= 80 ? 'bg-emerald-500' : (u.trustPoints || 0) >= 50 ? 'bg-amber-500' : 'bg-red-500'}`} 
                              style={{ width: `${Math.min(100, Math.max(0, u.trustPoints || 0))}%` }}
                            />
                          </div>
                          <span className="font-medium text-xs text-muted-foreground">{u.trustPoints || 0} pts</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {u.accountStatus === "active" ? (
                          <Badge variant="outline" className="bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800 flex items-center gap-1 w-fit shadow-sm">
                            <UserCheck className="w-3 h-3" /> Active
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800 flex items-center gap-1 w-fit shadow-sm">
                            <ShieldOff className="w-3 h-3" /> Locked
                          </Badge>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {canModify ? (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors">
                                <span className="sr-only">Open menu</span>
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-52 bg-card/95 backdrop-blur-xl border border-border/50 shadow-xl">
                              <DropdownMenuLabel className="font-semibold text-muted-foreground text-xs uppercase tracking-wider">Account Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator className="bg-border/50" />
                              <DropdownMenuItem 
                                className="cursor-pointer gap-2 hover:bg-primary/5 transition-colors focus:bg-primary/5"
                                onClick={() => {
                                  setSelectedUser(u);
                                  setIsRoleDialogOpen(true);
                                }}
                              >
                                <Key className="w-4 h-4 text-primary" />
                                <span>Change Role</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="cursor-pointer gap-2 hover:bg-amber-500/10 transition-colors focus:bg-amber-500/10 text-amber-600"
                                onClick={() => {
                                  setResetPwdUser(u);
                                  setResetPwdValue("");
                                  setIsResetPwdOpen(true);
                                }}
                              >
                                <RotateCcw className="w-4 h-4" />
                                <span>Reset Password</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="cursor-pointer gap-2 hover:bg-blue-500/10 transition-colors focus:bg-blue-500/10 text-blue-600"
                                onClick={() => {
                                  setEditStatsUser(u);
                                  setEditTrust(u.trustPoints || 0);
                                  setEditLimit(u.monthlyReportLimit || 7);
                                  setIsEditStatsOpen(true);
                                }}
                              >
                                <Shield className="w-4 h-4" />
                                <span>Trust & Limits</span>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator className="bg-border/50" />
                              <DropdownMenuItem 
                                className={`cursor-pointer gap-2 transition-colors ${u.accountStatus === 'active' ? 'text-red-600 hover:bg-red-500/10 focus:bg-red-500/10 focus:text-red-600' : 'text-emerald-600 hover:bg-emerald-500/10 focus:bg-emerald-500/10 focus:text-emerald-600'}`}
                                 onClick={() => handleStatusToggle(u.id, u.accountStatus || "active")}
                              >
                                {u.accountStatus === "active" ? (
                                  <><Lock className="w-4 h-4" /><span>Lock Account</span></>
                                ) : (
                                  <><Unlock className="w-4 h-4" /><span>Unlock Account</span></>
                                )}
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="cursor-pointer gap-2 hover:bg-orange-500/10 transition-colors focus:bg-orange-500/10 text-orange-600"
                                onClick={() => {
                                  if (confirm(`Reset all data for ${u.name}? This will clear issues and trust history.`)) {
                                    resetUserAccountData(u.id);
                                    toast.success("Account Data Reset", { description: "Institutional history purged." });
                                  }
                                }}
                              >
                                <UserX className="w-4 h-4" />
                                <span>Reset Identity Data</span>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator className="bg-border/50" />
                              <DropdownMenuItem 
                                className="cursor-pointer gap-2 hover:bg-red-600/10 transition-colors focus:bg-red-600/10 text-red-600 font-bold"
                                onClick={() => {
                                  if (confirm(`PERMANENTLY DELETE ${u.name}? All personal logs and profiles will be erased.`)) {
                                    deleteUser(u.id);
                                    toast.error("Handshake Terminated", { description: "Identity purged from institutional ledger." });
                                  }
                                }}
                              >
                                <Trash2 className="w-4 h-4" />
                                <span>Delete Identity</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        ) : (
                          <span className="text-xs text-muted-foreground uppercase tracking-widest font-black opacity-50"><Lock className="w-3 h-3 inline-block" /> Protected</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                      <div className="flex flex-col items-center justify-center gap-3">
                        <Users className="w-8 h-8 opacity-20" />
                        <p className="text-sm font-medium">No identities match your search criteria.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Add User Dialog */}
      <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
        <DialogContent className="sm:max-w-md bg-card border-border/50 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-primary" /> Register New Identity
            </DialogTitle>
            <DialogDescription className="font-medium">
              Create a new user on the platform. They can login immediately.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-foreground/70 uppercase tracking-widest">Full Name</label>
              <Input placeholder="E.g. John Doe" value={newUserName} onChange={e => setNewUserName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-foreground/70 uppercase tracking-widest">Email</label>
              <Input placeholder="E.g. john@campus.edu" type="email" value={newUserEmail} onChange={e => setNewUserEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-foreground/70 uppercase tracking-widest">Password (Optional)</label>
              <div className="relative">
                <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50" />
                <Input 
                  placeholder={`Defaults to ${newUserName.trim() ? newUserName.trim().toLowerCase().replace(/\s+/g, '') + '_2026' : 'name_2026'}`}
                  className="pl-9" 
                  value={newUserPassword} 
                  onChange={e => setNewUserPassword(e.target.value)} 
                />
              </div>
              <p className="text-[10px] text-muted-foreground italic">If left blank, password = lowercasename_2026</p>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-foreground/70 uppercase tracking-widest">Role</label>
              <div className="grid grid-cols-2 gap-2">
                {ASSIGNABLE_ROLES.map((role) => (
                  <Button
                    key={role}
                    variant={newUserRole === role ? "default" : "outline"}
                    className={`capitalize justify-start shadow-sm transition-all ${newUserRole === role ? "border-transparent bg-primary hover:bg-primary/90 text-primary-foreground font-semibold" : "border-border/50 text-muted-foreground/60 hover:text-foreground"}`}
                    onClick={() => setNewUserRole(role)}
                  >
                    {ROLE_LABELS[role as UserRole] || role}
                  </Button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter className="sm:justify-end border-t border-border/50 pt-4 mt-2">
            <Button variant="ghost" onClick={() => setIsAddUserOpen(false)} className="hover:bg-muted font-medium">Cancel</Button>
            <Button onClick={handleAddUser} className="font-bold">Register User</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reset Password Dialog */}
      <Dialog open={isResetPwdOpen} onOpenChange={setIsResetPwdOpen}>
        <DialogContent className="sm:max-w-md bg-card border-border/50 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-amber-500" /> Reset Password
            </DialogTitle>
            <DialogDescription className="font-medium">
              Set a new password for <span className="font-bold text-foreground">{resetPwdUser?.name}</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-3 rounded-xl bg-muted/30 border border-border/50 space-y-1">
              <p className="text-xs text-muted-foreground">Current password</p>
              <code className="text-sm font-mono font-bold">{resetPwdUser?.password || "demo123"}</code>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-foreground/70 uppercase tracking-widest">New Password</label>
              <Input 
                placeholder={`Defaults to ${resetPwdUser ? resetPwdUser.name.toLowerCase().replace(/\s+/g, '') + '_2026' : ''}`}
                value={resetPwdValue}
                onChange={e => setResetPwdValue(e.target.value)}
              />
              <p className="text-[10px] text-muted-foreground italic">Leave blank to reset to default (name_2026)</p>
            </div>
          </div>
          <DialogFooter className="sm:justify-end border-t border-border/50 pt-4 mt-2">
            <Button variant="ghost" onClick={() => setIsResetPwdOpen(false)} className="hover:bg-muted font-medium">Cancel</Button>
            <Button onClick={handleResetPassword} className="font-bold bg-amber-500 hover:bg-amber-600 text-white">Reset Password</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modify Role Dialog */}
      <Dialog open={isRoleDialogOpen} onOpenChange={setIsRoleDialogOpen}>
        <DialogContent className="sm:max-w-md bg-card border-border/50 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <Key className="w-5 h-5 text-primary" /> Change Role
            </DialogTitle>
            <DialogDescription className="font-medium">
              Assign a new role for <span className="font-bold text-foreground">{selectedUser?.name}</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 py-4">
            {ASSIGNABLE_ROLES.map((role) => (
              <Button
                key={role}
                variant={selectedUser?.role === role ? "default" : "outline"}
                className={`capitalize justify-start shadow-sm transition-all ${selectedUser?.role === role ? "border-transparent bg-primary hover:bg-primary/90 text-primary-foreground font-semibold" : "border-border/50 text-muted-foreground hover:border-primary/50 hover:text-foreground"}`}
                onClick={() => handleRoleChange(role)}
              >
                <Shield className={`w-4 h-4 mr-2 ${selectedUser?.role === role ? "opacity-100" : "opacity-50"}`} />
                {ROLE_LABELS[role as UserRole] || role}
              </Button>
            ))}
          </div>
          <DialogFooter className="sm:justify-end border-t border-border/50 pt-4 mt-2">
            <Button variant="ghost" onClick={() => setIsRoleDialogOpen(false)} className="hover:bg-muted font-medium">Cancel</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Edit Stats Dialog */}
      <Dialog open={isEditStatsOpen} onOpenChange={setIsEditStatsOpen}>
        <DialogContent className="sm:max-w-md bg-card border-border/50 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <Shield className="w-5 h-5 text-blue-500" /> Trust & Quota Management
            </DialogTitle>
            <DialogDescription className="font-medium">
              Manually adjust parameters for <span className="font-bold text-foreground">{editStatsUser?.name}</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Trust Points</label>
              <Input 
                type="number" 
                value={editTrust} 
                onChange={e => setEditTrust(parseInt(e.target.value) || 0)} 
                className="bg-muted/30 border-none h-12 rounded-xl font-bold text-lg"
              />
              <p className="text-[10px] text-muted-foreground italic">Affects user's credibility and social escalation threshold.</p>
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Monthly Report Limit</label>
              <div className="flex items-center gap-3">
                <Input 
                  type="number" 
                  value={editLimit} 
                  onChange={e => setEditLimit(parseInt(e.target.value) || 0)} 
                  className="bg-muted/30 border-none h-12 rounded-xl font-bold text-lg flex-1"
                />
              </div>
              <div className="flex flex-wrap gap-2 mt-1">
                <Button 
                  type="button"
                  size="sm" 
                  variant="outline" 
                  onClick={() => setEditLimit(prev => Math.max(0, prev - 1))}
                  className="h-8 px-2 border-border/50 text-xs font-bold hover:bg-muted/80 transition-all"
                >
                  -1
                </Button>
                <Button 
                  type="button"
                  size="sm" 
                  variant="outline" 
                  onClick={() => setEditLimit(prev => Math.max(0, prev - 2))}
                  className="h-8 px-2 border-border/50 text-xs font-bold hover:bg-muted/80 transition-all"
                >
                  -2
                </Button>
                <Button 
                  type="button"
                  size="sm" 
                  variant="outline" 
                  onClick={() => setEditLimit(prev => prev + 1)}
                  className="h-8 px-2 border-border/50 text-xs font-bold hover:bg-muted/80 transition-all"
                >
                  +1
                </Button>
                <Button 
                  type="button"
                  size="sm" 
                  variant="outline" 
                  onClick={() => setEditLimit(prev => prev + 2)}
                  className="h-8 px-2 border-border/50 text-xs font-bold hover:bg-muted/80 transition-all"
                >
                  +2
                </Button>
                <Button 
                  type="button"
                  size="sm" 
                  variant="outline" 
                  onClick={() => setEditLimit(prev => prev + 5)}
                  className="h-8 px-2 border-border/50 text-xs font-bold hover:bg-muted/80 transition-all"
                >
                  +5
                </Button>
              </div>
              
              {editStatsUser && (
                <div className="bg-primary/5 border border-primary/10 rounded-2xl p-4 mt-4 space-y-2">
                  <p className="text-[10px] font-black uppercase tracking-widest text-primary">Live Quota Calculator</p>
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-muted-foreground">Reports Consumed (Used):</span>
                    <span className="text-foreground font-black tabular-nums">{editStatsUser.monthlyReportsUsed || 0}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-muted-foreground">New Limit Set:</span>
                    <span className="text-foreground font-black tabular-nums">{editLimit}</span>
                  </div>
                  <div className="border-t border-primary/10 pt-2 flex items-center justify-between text-xs font-bold">
                    <span className="text-primary">Reports Left for User:</span>
                    <span className="text-primary font-black text-sm tabular-nums">
                      {Math.max(0, editLimit - (editStatsUser.monthlyReportsUsed || 0))} left out of {editLimit}
                    </span>
                  </div>
                </div>
              )}
              
              <p className="text-[10px] text-muted-foreground italic">Maximum number of incidents this user can report per cycle.</p>
            </div>
          </div>
          <DialogFooter className="sm:justify-end border-t border-border/50 pt-4 mt-2">
            <Button variant="ghost" onClick={() => setIsEditStatsOpen(false)} className="hover:bg-muted font-medium">Cancel</Button>
            <Button onClick={handleUpdateStats} className="font-bold bg-blue-600 hover:bg-blue-700 text-white">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
