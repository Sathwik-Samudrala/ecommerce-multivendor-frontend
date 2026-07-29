import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon,
  hint,
  tone = "primary",
  className,
}: {
  label: string;
  value: string;
  icon: ReactNode;
  hint?: string;
  tone?: "primary" | "success" | "warning" | "destructive";
  className?: string;
}) {
  const toneClasses: Record<string, string> = {
    primary: "bg-primary/10 text-primary",
    success: "bg-success/15 text-success",
    warning: "bg-warning/20 text-warning-foreground",
    destructive: "bg-destructive/10 text-destructive",
  };

  return (
    <div
      className={cn(
        "card-surface flex items-start gap-4 p-5 transition-shadow hover:shadow-lift",
        className,
      )}
    >
      <span
        className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-xl", toneClasses[tone])}
      >
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className="mt-1 truncate text-2xl font-bold font-display">{value}</p>
        {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
      </div>
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="card-surface flex items-center gap-4 p-5">
      <div className="h-11 w-11 shrink-0 animate-pulse rounded-xl bg-primary/10" />
      <div className="flex-1 space-y-2">
        <div className="h-3 w-1/2 animate-pulse rounded bg-primary/10" />
        <div className="h-5 w-2/3 animate-pulse rounded bg-primary/10" />
      </div>
    </div>
  );
}
