"use client";

import { getNotifications, markNotificationRead, markAllNotificationsRead, clearAllNotifications, subscribeToStore } from "@/lib/mock-data";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bell, BellRing, Info, AlertTriangle, ShieldCheck, Megaphone, CheckCircle2, Zap, Clock, ChevronRight, X } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

export function Notifications() {
  const { user } = useAuth();
  const router = useRouter();
  const [tick, setTick] = useState(0);
  const refresh = () => setTick(t => t + 1);

  useEffect(() => {
    const unsubscribe = subscribeToStore(refresh);
    return () => unsubscribe();
  }, []);

  if (!user) return null;

  const notifications = getNotifications(user.role);
  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAll = () => {
    markAllNotificationsRead(user.role);
    toast.success("Signal matrix cleared.");
    refresh();
  };

  const handleClearAll = () => {
    clearAllNotifications(user.role);
    toast.success("Signal matrix purged.");
    refresh();
  };

  const iconMap = {
    announcement: <Megaphone className="h-4 w-4" />,
    alert: <AlertTriangle className="h-4 w-4" />,
    feature_update: <Zap className="h-4 w-4" />,
    maintenance: <Info className="h-4 w-4" />,
    policy_update: <ShieldCheck className="h-4 w-4" />,
    emergency: <AlertTriangle className="h-4 w-4" />,
  };

  const typeColors = {
    announcement: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    alert: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    feature_updates: "bg-primary/10 text-primary border-primary/20", // Fixed key mismatch if any
    feature_update: "bg-primary/10 text-primary border-primary/20",
    maintenance: "bg-slate-500/10 text-slate-500 border-slate-500/20",
    policy_update: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    emergency: "bg-destructive/10 text-destructive border-destructive/20",
  };

  return (
    <div className="w-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/40 pb-4 mb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-primary font-semibold text-[10px] uppercase tracking-widest bg-primary/5 px-2 py-0.5 rounded border border-primary/10">
             <BellRing className="h-3 w-3" /> Intuitive Signal Node
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          {unreadCount > 0 && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleMarkAll} 
              className="h-10 px-6 rounded-xl border-border/50 bg-background shadow-sm hover:bg-muted text-[10px] font-black uppercase tracking-[0.15em] gap-2 transition-all hover:scale-[1.02]"
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Acknowledge All
            </Button>
          )}
          {notifications.length > 0 && (
            <Button 
              variant="destructive" 
              size="sm" 
              onClick={handleClearAll} 
              className="h-10 px-6 rounded-xl bg-rose-600/10 text-rose-500 border border-rose-500/20 hover:bg-rose-600/20 text-[10px] font-black uppercase tracking-[0.15em] gap-2 transition-all hover:scale-[1.02] hover:text-rose-600"
            >
              <X className="h-4 w-4" /> Purge Stream
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {notifications.length === 0 ? (
          <div className="py-8 px-6 rounded-2xl border border-dashed border-border/60 bg-muted/5 flex flex-col items-center text-center animate-fade-in">
             <div className="w-12 h-12 rounded-xl bg-muted/20 flex items-center justify-center mb-3">
                <Bell className="h-5 w-5 text-muted-foreground/50" />
             </div>
             <h3 className="text-base font-semibold tracking-tight text-foreground">Zero Signal Latency</h3>
             <p className="text-muted-foreground text-xs max-w-xs mt-1.5 font-medium">No new institutional broadcasts detected. Your governance stream is clear.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 animate-fade-in-up">
            {notifications.map((notif, idx) => (
              <div 
                key={notif.id} 
                className={cn(
                  "group relative backdrop-blur-xl border rounded-[28px] p-6 transition-all duration-500 flex flex-col md:flex-row gap-6 overflow-hidden",
                  !notif.read 
                    ? "bg-primary/5 border-primary/20 shadow-lg shadow-primary/5" 
                    : "bg-card/40 border-border/50 hover:bg-card/60"
                )}
                style={{ animationDelay: `${idx * 0.05}s` }}
              >
                {!notif.read && (
                  <div className="absolute top-0 right-0 p-1">
                     <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                  </div>
                )}

                <div className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm border transition-transform group-hover:scale-110",
                  typeColors[notif.type as keyof typeof typeColors] || typeColors.announcement
                )}>
                  {iconMap[notif.type as keyof typeof iconMap] || iconMap.announcement}
                </div>

                <div className="flex-1 min-w-0 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <h4 className={cn(
                        "text-lg tracking-tight",
                        !notif.read ? "font-black text-foreground" : "font-black text-muted-foreground/60"
                      )}>{notif.title}</h4>
                      {!notif.read && (
                        <Badge className="text-[10px] font-black px-2.5 py-0.5 bg-primary text-white border-none rounded-full shadow-lg shadow-primary/20">
                          PRIORITY_SYNC
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-black text-muted-foreground/40 uppercase tracking-widest font-mono">
                       <Clock className="h-3 w-3" /> {new Date(notif.timestamp).toLocaleString()}
                    </div>
                  </div>

                  <p className={cn(
                    "text-sm leading-relaxed max-w-3xl",
                    !notif.read ? "font-medium text-foreground/80" : "font-medium text-muted-foreground/70"
                  )}>
                    {notif.message}
                  </p>
                  
                  <div className="flex items-center justify-between pt-2">
                    {notif.ctaLabel ? (
                       <Button 
                         variant="default" 
                         size="sm" 
                         className="h-10 px-6 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-[10px] uppercase tracking-widest gap-2 shadow-lg"
                         onClick={() => {
                            if (!notif.read) markNotificationRead(notif.id);
                            if (notif.ctaUrl) router.push(notif.ctaUrl);
                            refresh();
                         }}
                       >
                          {notif.ctaLabel} <ChevronRight className="h-3 w-3" />
                       </Button>
                    ) : <div />}
                    
                    {!notif.read && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-10 px-6 rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/5 text-[10px] font-black uppercase tracking-widest transition-all" 
                        onClick={() => { markNotificationRead(notif.id); refresh(); }}
                      >
                        Acknowledge Protocol
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
