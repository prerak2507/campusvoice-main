"use client";

import { useState, useEffect, useRef } from "react";
import { UserProfile, UserRole, ROLE_LABELS } from "@/types/roles";
import { getUsers, updateUser, addUser, subscribeToStore } from "@/lib/mock-data";
import { useAuth } from "@/contexts/AuthContext";
import { Search, UserCheck, Shield, ShieldOff, Lock, Unlock, Users, Key, MoreVertical, Plus, Upload, UserPlus } from "lucide-react";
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
  
  // Add User State
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserRole, setNewUserRole] = useState<UserRole>("student");
  const fileInputRef = useRef<HTMLInputElement>(null);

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
  };

  const handleRoleChange = (newRole: UserRole) => {
    if (selectedUser) {
      updateUser(selectedUser.id, { role: newRole });
      setIsRoleDialogOpen(false);
      setSelectedUser(null);
    }
  };

  const handleAddUser = () => {
    if (!newUserName.trim() || !newUserEmail.trim()) {
      toast.error("Missing Information", { description: "Please provide a name and email." });
      return;
    }
    const existingUser = getUsers().find(u => u.email.toLowerCase() === newUserEmail.trim().toLowerCase());
    if (existingUser) {
      updateUser(existingUser.id, { name: newUserName.trim(), role: newUserRole });
      toast.success("Identity Updated", { description: `${newUserName}'s role updated to ${newUserRole}.` });
    } else {
      addUser({
        name: newUserName.trim(),
        email: newUserEmail.trim(),
        role: newUserRole
      });
      toast.success("User Added", { description: `${newUserName} has been registered as ${newUserRole}.` });
    }
    setNewUserName("");
    setNewUserEmail("");
    setNewUserRole("student");
    setIsAddUserOpen(false);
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
        
        // Skip header row
        for(let i = 1; i < lines.length; i++) {
            const [name, email, role] = lines[i].split(",").map(s => s.trim());
            if (name && email && role) {
                // Prevent admins from bulk-adding developers
                const cleanRole = role.toLowerCase() as UserRole;
                if (currentUser?.role === 'admin' && cleanRole === 'developer') continue;
                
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

  const roleColors: Record<UserRole, string> = {
    student: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800",
    hosteller: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800",
    faculty: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
    staff: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800",
    warden: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border-purple-200 dark:border-purple-800",
    admin: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800",
    developer: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700"
  };

  const AVAILABLE_ROLES: UserRole[] = ["student", "hosteller", "faculty", "staff", "warden", "admin", "developer"];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground">Identity Management</h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium">Control institutional access and role assignments.</p>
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
            <div className="flex flex-wrap gap-2 w-full md:w-auto">
              {(["all", ...AVAILABLE_ROLES]).map((role) => {
                // Hide Developer from filters if Admin
                if (currentUser?.role === 'admin' && role === 'developer') return null;

                return (
                  <Badge
                    key={role}
                    variant="outline"
                    className={`cursor-pointer transition-colors hover:bg-muted ${roleFilter === role ? "bg-primary text-primary-foreground hover:bg-primary/90 border-transparent shadow-sm" : "border-border/50 text-muted-foreground"}`}
                    onClick={() => setRoleFilter(role as any)}
                  >
                    {ROLE_LABELS[role as UserRole] || role.charAt(0).toUpperCase() + role.slice(1)}
                  </Badge>
                );
              })}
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
                  <th className="px-6 py-4 font-semibold">Trust Score</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {filteredUsers.map((u) => {
                  // Prevent Admin from modifying Developer
                  const canModify = !(currentUser?.role === 'admin' && u.role === 'developer');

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
                            <ShieldOff className="w-3 h-3" /> Suspended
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
                            <DropdownMenuContent align="end" className="w-48 bg-card/95 backdrop-blur-xl border border-border/50 shadow-xl">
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
                                <span>Modify Role Access</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className={`cursor-pointer gap-2 transition-colors ${u.accountStatus === 'active' ? 'text-red-600 hover:bg-red-500/10 focus:bg-red-500/10 focus:text-red-600' : 'text-emerald-600 hover:bg-emerald-500/10 focus:bg-emerald-500/10 focus:text-emerald-600'}`}
                                 onClick={() => handleStatusToggle(u.id, u.accountStatus || "active")}
                              >
                                {u.accountStatus === "active" ? (
                                  <><Lock className="w-4 h-4" /><span>Suspend Account</span></>
                                ) : (
                                  <><Unlock className="w-4 h-4" /><span>Restore Access</span></>
                                )}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        ) : (
                          <span className="text-xs text-muted-foreground uppercase tracking-widest font-black opacity-50"><Lock className="w-3 h-3 inline-block" /> Locked</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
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
              Create a new user node on the governance network.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-foreground/70">Full Name</label>
              <Input placeholder="E.g. John Doe" value={newUserName} onChange={e => setNewUserName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-foreground/70">Institutional Email</label>
              <Input placeholder="E.g. john@campus.edu" type="email" value={newUserEmail} onChange={e => setNewUserEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-foreground/70">Initial Role Assignment</label>
              <div className="grid grid-cols-2 gap-2">
                {AVAILABLE_ROLES.map((role) => {
                  if (currentUser?.role === 'admin' && role === 'developer') return null;
                  return (
                    <Button
                      key={role}
                      variant={newUserRole === role ? "default" : "outline"}
                      className={`capitalize justify-start shadow-sm transition-all ${newUserRole === role ? "border-transparent bg-primary hover:bg-primary/90 text-primary-foreground font-semibold" : "border-border/50 text-muted-foreground/60 hover:text-foreground"}`}
                      onClick={() => setNewUserRole(role)}
                    >
                      {ROLE_LABELS[role as UserRole] || role}
                    </Button>
                  );
                })}
              </div>
            </div>
          </div>
          <DialogFooter className="sm:justify-end border-t border-border/50 pt-4 mt-2">
            <Button variant="ghost" onClick={() => setIsAddUserOpen(false)} className="hover:bg-muted font-medium">Cancel</Button>
            <Button onClick={handleAddUser} className="font-bold">Register User</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modify Role Dialog */}
      <Dialog open={isRoleDialogOpen} onOpenChange={setIsRoleDialogOpen}>
        <DialogContent className="sm:max-w-md bg-card border-border/50 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <Key className="w-5 h-5 text-primary" /> Modify Role Allocation
            </DialogTitle>
            <DialogDescription className="font-medium">
              Elevating or restricting role access for <span className="font-bold text-foreground">{selectedUser?.name}</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 py-4">
            {AVAILABLE_ROLES.map((role) => {
              if (currentUser?.role === 'admin' && role === 'developer') return null;
              return (
                <Button
                  key={role}
                  variant={selectedUser?.role === role ? "default" : "outline"}
                  className={`capitalize justify-start shadow-sm transition-all ${selectedUser?.role === role ? "border-transparent bg-primary hover:bg-primary/90 text-primary-foreground font-semibold" : "border-border/50 text-muted-foreground hover:border-primary/50 hover:text-foreground"}`}
                  onClick={() => handleRoleChange(role)}
                >
                  <Shield className={`w-4 h-4 mr-2 ${selectedUser?.role === role ? "opacity-100" : "opacity-50"}`} />
                  {ROLE_LABELS[role as UserRole] || role}
                </Button>
              );
            })}
          </div>
          <DialogFooter className="sm:justify-end border-t border-border/50 pt-4 mt-2">
            <Button variant="ghost" onClick={() => setIsRoleDialogOpen(false)} className="hover:bg-muted font-medium">Cancel</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
