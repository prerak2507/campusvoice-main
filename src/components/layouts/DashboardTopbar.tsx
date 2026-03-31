"use client";

import { useAuth, ROLE_DASHBOARD_PATHS } from "@/contexts/AuthContext";
import { useRouter } from 'next/navigation';
import { Bell, LogOut, ChevronDown, CheckCircle2, Search, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROLE_LABELS } from "@/types/roles";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuGroup,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { getNotifications, markNotificationRead, getSettings, subscribeToStore } from "@/lib/mock-data";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { useState, useEffect } from "react";

export function DashboardTopbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [, setTick] = useState(0);

  useEffect(() => {
    return subscribeToStore(() => setTick(t => t + 1));
  }, []);

  if (!user) return null;

  const settings = getSettings();
  const notifications = getNotifications(user.role).slice(0, 5); 
  const unreadCount = notifications.filter(n => !n.read).length;

  const handleNotificationClick = (id: string) => {
    markNotificationRead(id);
    router.push(ROLE_DASHBOARD_PATHS[user.role] + "/notifications");
  };

  return (
    <>
      {settings.maintenanceMode && (
        <div className="bg-red-600 text-white text-[10px] font-black uppercase tracking-[0.2em] py-2 flex items-center justify-center gap-3 animate-pulse relative z-50">
           <AlertCircle className="h-3 w-3" /> System Maintenance in Progress - Institutional Writes Restricted
        </div>
      )}
      <header className="h-[60px] border-b border-border bg-background flex items-center justify-between px-6 sticky top-0 z-30 transition-all duration-300">
        <div className="flex items-center gap-4 flex-1">
          <SidebarTrigger className="text-muted-foreground hover:text-foreground hover:bg-muted transition-colors h-9 w-9" />
          <div className="h-5 w-px bg-border mx-2 hidden md:block" />
          <div className="relative hidden lg:flex items-center max-w-md w-full">
            <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search reports, tasks, or settings..." 
              className="pl-9 h-9 bg-muted/50 border-none focus-visible:ring-1 focus-visible:ring-primary/50 placeholder:text-muted-foreground/60 rounded-md text-sm"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground hover:bg-muted rounded-full h-9 w-9">
                <Bell className="h-[18px] w-[18px]" />
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full ring-2 ring-background" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 mt-2 rounded-2xl border-border/50 shadow-2xl shadow-primary/10 p-2">
              <DropdownMenuLabel className="font-normal flex items-center justify-between px-3 py-2">
                <span className="font-bold text-sm">Real-time Activity</span>
                {unreadCount > 0 && <Badge variant="secondary" className="text-[10px] bg-primary/10 text-primary border-none">{unreadCount} New</Badge>}
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="opacity-50" />
              <DropdownMenuGroup className="max-h-80 overflow-y-auto mt-1">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-sm text-muted-foreground italic">
                    No active alerts for your role.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <DropdownMenuItem 
                      key={n.id} 
                      className={`flex flex-col items-start gap-1 p-3 rounded-xl mb-1 cursor-pointer transition-colors ${!n.read ? 'bg-primary/5 border border-primary/10' : 'hover:bg-muted/50'}`}
                      onClick={() => handleNotificationClick(n.id)}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className={`text-sm ${!n.read ? 'font-bold' : 'font-semibold'}`}>{n.title}</span>
                        {!n.read && <div className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 shadow-sm shadow-primary" />}
                      </div>
                      <span className="text-xs text-muted-foreground line-clamp-1 opacity-80">{n.message}</span>
                      <span className="text-[10px] font-medium text-muted-foreground/40 mt-1 uppercase tracking-tighter">{new Date(n.timestamp).toLocaleDateString()}</span>
                    </DropdownMenuItem>
                  ))
                )}
              </DropdownMenuGroup>
              <DropdownMenuSeparator className="opacity-50" />
              <DropdownMenuItem 
                className="w-full text-center text-primary justify-center font-bold text-xs py-2 cursor-pointer hover:bg-primary/5 rounded-xl"
                onClick={() => router.push(ROLE_DASHBOARD_PATHS[user.role] + "/notifications")}
              >
                Enter Notification Center
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="h-8 w-px bg-border/40 mx-1 hidden sm:block" />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="gap-2 text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-full h-10 pl-2 pr-3 ml-2 border border-border/50">
                <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
                  {user.name.charAt(0)}
                </div>
                <div className="hidden sm:flex flex-col items-start gap-0.5 max-w-[100px]">
                  <span className="text-xs font-semibold text-foreground leading-none truncate w-full">{user.name}</span>
                  <span className="text-[10px] text-muted-foreground leading-none truncate w-full">{ROLE_LABELS[user.role]}</span>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 mt-2 rounded-2xl border-border/50 shadow-2xl shadow-primary/10 p-2">
              <DropdownMenuLabel className="font-bold text-xs text-muted-foreground px-3 py-2 uppercase tracking-widest">Account Hub</DropdownMenuLabel>
              <DropdownMenuItem className="rounded-xl py-2 cursor-pointer" onClick={() => router.push(ROLE_DASHBOARD_PATHS[user.role] + "/settings")}>
                Profile Settings
              </DropdownMenuItem>
              <DropdownMenuItem className="rounded-xl py-2 cursor-pointer" onClick={() => router.push(ROLE_DASHBOARD_PATHS[user.role] + "/trust")}>
                Trust Score
              </DropdownMenuItem>
              <DropdownMenuSeparator className="opacity-50" />
              <DropdownMenuItem onClick={() => { logout(); router.push("/login"); }} className="text-destructive font-semibold rounded-xl py-2 cursor-pointer hover:bg-destructive/10">
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
    </>
  );
}
