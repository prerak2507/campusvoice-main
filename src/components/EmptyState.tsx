"use client";

import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center py-8 px-4 text-center animate-fade-in", className)}>
      <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-muted mb-3">
        <Icon className="w-5 h-5 text-muted-foreground" />
      </div>
      <h3 className="text-base font-semibold mb-1">{title}</h3>
      <p className="text-xs text-muted-foreground max-w-sm mb-3">{description}</p>
      {action}
    </div>
  );
}
