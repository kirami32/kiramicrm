"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { Menu, MenuContent, MenuItem, MenuLabel, MenuTrigger } from "@/components/ui/menu";
import { COMPANY_STATUSES, type CompanyStatus } from "@/lib/types";
import { STATUS_META } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function StatusDot({ status, className }: { status: CompanyStatus; className?: string }) {
  return <span className={cn("size-2 shrink-0 rounded-full", STATUS_META[status].dot, className)} />;
}

export function StatusBadge({
  status,
  className,
  showDot = true,
}: {
  status: CompanyStatus;
  className?: string;
  showDot?: boolean;
}) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-1.5 py-0.5 text-[11px] leading-4 font-medium whitespace-nowrap",
        meta.pill,
        className,
      )}
    >
      {showDot && <span className={cn("size-1.5 rounded-full", meta.dot)} />}
      {meta.label}
    </span>
  );
}

export function StatusSelect({
  value,
  onChange,
  align = "start",
}: {
  value: CompanyStatus;
  onChange: (status: CompanyStatus) => void;
  align?: "start" | "end";
}) {
  return (
    <Menu>
      <MenuTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-1 rounded-md transition-opacity hover:opacity-80"
        >
          <StatusBadge status={value} />
          <ChevronDown className="size-3 text-fg-subtle" />
        </button>
      </MenuTrigger>
      <MenuContent align={align}>
        <MenuLabel>Durum</MenuLabel>
        {COMPANY_STATUSES.map((s) => (
          <MenuItem key={s} onSelect={() => onChange(s)}>
            <StatusDot status={s} />
            <span className="flex-1">{STATUS_META[s].label}</span>
            {value === s && <span className="text-[11px] text-accent">✓</span>}
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  );
}

/** 0–100 likelihood, drawn as a compact bar. */
export function ProbabilityBar({ value, className }: { value: number; className?: string }) {
  const tone = value >= 65 ? "bg-success" : value >= 35 ? "bg-warning" : "bg-fg-subtle";
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="h-1 w-14 overflow-hidden rounded-full bg-bg-inset">
        <div className={cn("h-full rounded-full", tone)} style={{ width: `${value}%` }} />
      </div>
      <span className="text-[11px] text-fg-muted tabular-nums">%{value}</span>
    </div>
  );
}

/** 1–10 visit quality, drawn as ten ticks — readable at a glance in a list. */
export function ScoreMeter({ value, className }: { value: number; className?: string }) {
  const tone = value >= 8 ? "bg-success" : value >= 5 ? "bg-warning" : "bg-danger";
  return (
    <div className={cn("flex items-center gap-1.5", className)} title={`Ziyaret puanı ${value}/10`}>
      <div className="flex gap-[2px]">
        {Array.from({ length: 10 }, (_, i) => (
          <span
            key={i}
            className={cn("h-3 w-[3px] rounded-full", i < value ? tone : "bg-bg-inset")}
          />
        ))}
      </div>
      <span className="text-[11px] font-medium text-fg-muted tabular-nums">{value}</span>
    </div>
  );
}
