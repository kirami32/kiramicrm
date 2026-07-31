"use client";

import * as React from "react";
import { TrendingDown, TrendingUp, type LucideIcon } from "lucide-react";
import { Progress } from "@/components/ui/misc";
import { cn } from "@/lib/utils";

export function KpiCard({
  label,
  value,
  sub,
  icon: Icon,
  progress,
  trend,
  tone = "default",
  onClick,
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  icon: LucideIcon;
  progress?: number;
  trend?: { value: number; label: string };
  tone?: "default" | "accent" | "success" | "warning";
  onClick?: () => void;
}) {
  const toneClass = {
    default: "text-fg-subtle",
    accent: "text-accent",
    success: "text-success",
    warning: "text-warning",
  }[tone];

  const Wrapper = onClick ? "button" : "div";

  return (
    <Wrapper
      onClick={onClick}
      className={cn(
        "flex flex-col gap-2 rounded-card border border-border bg-bg-elevated p-3.5 text-left transition-colors",
        onClick && "hover:border-border-strong hover:bg-bg-hover",
      )}
    >
      <div className="flex items-center gap-2">
        <Icon className={cn("size-3.5", toneClass)} />
        <span className="text-[11px] font-medium tracking-wide text-fg-muted uppercase">
          {label}
        </span>
        {trend && (
          <span
            className={cn(
              "ml-auto inline-flex items-center gap-0.5 text-[11px] font-medium",
              trend.value >= 0 ? "text-success" : "text-danger",
            )}
            title={trend.label}
          >
            {trend.value >= 0 ? (
              <TrendingUp className="size-3" />
            ) : (
              <TrendingDown className="size-3" />
            )}
            {trend.value > 0 ? "+" : ""}
            {trend.value}
          </span>
        )}
      </div>

      <div className="flex items-baseline gap-1.5">
        <span className="text-[26px] leading-none font-semibold tracking-tight tabular-nums">
          {value}
        </span>
        {sub && <span className="text-[12px] text-fg-muted">{sub}</span>}
      </div>

      {progress !== undefined && <Progress value={progress} className="mt-0.5" />}
    </Wrapper>
  );
}
