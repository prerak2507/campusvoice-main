"use client";

import { useAuth } from "@/contexts/AuthContext";
import { usePathname } from "next/navigation";
import { ROLE_LABELS } from "@/types/roles";
import { getNavGroups } from "@/config/navigation";
import { getSettings } from "@/lib/mock-data";
import Link from "next/link";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { Shield } from "lucide-react";
import { cn } from "@/lib/utils";

export function DashboardSidebar() {
  const { user } = useAuth();
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const pathname = usePathname();

  if (!user) return null;

  const navGroups = getNavGroups(user.role);

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border bg-sidebar/95 backdrop-blur-xl">
      <SidebarHeader className="p-4 border-b border-sidebar-border/50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0 shadow-sm shadow-blue-500/20">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-white">
              <rect width="18" height="18" x="3" y="3" rx="2" />
              <path d="M3 9h18" />
              <path d="M3 15h18" />
            </svg>
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <div className="text-sm font-bold text-sidebar-foreground">CampusVoice</div>
              <div className="text-[11px] text-sidebar-muted font-medium mt-0.5 truncate max-w-[120px]">{getSettings().campusName}</div>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="px-4 gap-6">
        {navGroups.map((group) => (
          <SidebarGroup key={group.label} className="p-0">
            {!collapsed && (
              <SidebarGroupLabel className="text-[11px] font-bold uppercase tracking-wider text-sidebar-muted px-4 mb-2 mt-2">
                {group.label}
              </SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu className="gap-1 px-2">
                {group.items.map((item) => {
                  const isActive = pathname === item.url;
                  return (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton asChild isActive={isActive} className={cn(
                        "h-10 px-3 rounded-lg transition-all duration-200 w-full relative",
                        isActive 
                          ? "bg-sidebar-accent text-sidebar-foreground font-semibold" 
                          : "text-sidebar-muted hover:text-sidebar-foreground hover:bg-sidebar-accent/50 font-medium"
                      )}>
                        <Link href={item.url} className="flex items-center gap-3 w-full">
                          {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-primary rounded-r-md" />}
                          <item.icon className={cn("h-4 w-4 flex-shrink-0", isActive ? "text-primary" : "text-sidebar-muted")} />
                          {!collapsed && <span className="text-sm">{item.title}</span>}
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-sidebar-border/50">
        {!collapsed && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3 p-2 rounded-lg bg-sidebar-accent/50 border border-sidebar-border/50">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-xs shrink-0">
                {user.name.charAt(0)}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-sidebar-foreground leading-tight">{user.name}</span>
                <span className="text-xs text-sidebar-muted leading-tight">{ROLE_LABELS[user.role as import('@/types/roles').UserRole] || user.role}</span>
              </div>
            </div>
            <Link href="/login" className="flex items-center gap-2 text-xs text-sidebar-muted hover:text-sidebar-foreground px-2 py-1.5 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
              Sign Out
            </Link>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
