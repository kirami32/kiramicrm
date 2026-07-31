"use client";

import * as React from "react";
import {
  CheckCircle2,
  ClipboardPlus,
  Clock,
  MapPin,
  MoreHorizontal,
  Pencil,
  Phone,
  Trash2,
  XCircle,
} from "lucide-react";
import type { PlannedVisit } from "@/lib/types";
import { PURPOSE_META } from "@/lib/constants";
import { addMinutesToTime, fmtDuration } from "@/lib/format";
import { useCrm } from "@/lib/store";
import { useUi } from "@/lib/ui-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CompanyAvatar } from "@/components/ui/misc";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import { StatusDot } from "@/components/shared/status";
import { cn } from "@/lib/utils";

export function PlanRow({
  plan,
  showTime = true,
  dense = false,
  handle,
  className,
}: {
  plan: PlannedVisit;
  showTime?: boolean;
  dense?: boolean;
  /** drag handle injected by the planner */
  handle?: React.ReactNode;
  className?: string;
}) {
  const company = useCrm((s) => s.companies.find((c) => c.id === plan.companyId));
  const setPlanStatus = useCrm((s) => s.setPlanStatus);
  const deletePlan = useCrm((s) => s.deletePlan);
  const ui = useUi();

  if (!company) return null;

  const done = plan.status === "done";
  const cancelled = plan.status === "cancelled";

  return (
    <div
      className={cn(
        "group flex items-center gap-3 border-b border-border bg-bg-elevated px-3 last:border-b-0 transition-colors hover:bg-bg-hover",
        dense ? "py-2" : "py-2.5",
        cancelled && "opacity-50",
        className,
      )}
    >
      {handle}

      {showTime && (
        <div className="flex w-[52px] shrink-0 flex-col items-end leading-tight">
          <span
            className={cn(
              "text-[13px] font-semibold tabular-nums",
              done ? "text-fg-subtle line-through" : "text-fg",
            )}
          >
            {plan.startTime}
          </span>
          <span className="text-[11px] text-fg-subtle tabular-nums">
            {addMinutesToTime(plan.startTime, plan.durationMinutes)}
          </span>
        </div>
      )}

      <CompanyAvatar name={company.name} size={dense ? 24 : 30} />

      <button
        type="button"
        onClick={() => ui.openDetail(company.id)}
        className="min-w-0 flex-1 text-left"
      >
        <div className="flex items-center gap-1.5">
          <StatusDot status={company.status} />
          <span
            className={cn(
              "truncate text-[13px] font-medium",
              done && "text-fg-muted line-through",
            )}
          >
            {company.name}
          </span>
        </div>
        <div className="mt-0.5 flex items-center gap-2 text-[11px] text-fg-subtle">
          <span className="truncate">{company.address || company.sector}</span>
          {plan.note && <span className="hidden truncate sm:inline">· {plan.note}</span>}
        </div>
      </button>

      <Badge className="hidden shrink-0 sm:inline-flex">{PURPOSE_META[plan.purpose].short}</Badge>

      <span className="hidden shrink-0 items-center gap-1 text-[11px] text-fg-subtle md:inline-flex">
        <Clock className="size-3" />
        {fmtDuration(plan.durationMinutes)}
      </span>

      {done ? (
        <Badge variant="success" className="shrink-0">
          <CheckCircle2 className="size-3" /> Yapıldı
        </Badge>
      ) : (
        <Button
          size="sm"
          variant="primary"
          className="shrink-0"
          onClick={() => ui.openVisit({ companyId: company.id, date: plan.date })}
        >
          <ClipboardPlus />
          <span className="hidden sm:inline">Rapor</span>
        </Button>
      )}

      <Menu>
        <MenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Ziyaret işlemleri"
            className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
          >
            <MoreHorizontal />
          </Button>
        </MenuTrigger>
        <MenuContent align="end">
          <MenuItem onSelect={() => ui.openPlan({ planId: plan.id })}>
            <Pencil /> Düzenle
          </MenuItem>
          {company.mapsUrl && (
            <MenuItem asChild>
              <a href={company.mapsUrl} target="_blank" rel="noreferrer">
                <MapPin /> Yol tarifi
              </a>
            </MenuItem>
          )}
          {company.phone && (
            <MenuItem asChild>
              <a href={`tel:${company.phone.replace(/\s/g, "")}`}>
                <Phone /> Ara
              </a>
            </MenuItem>
          )}
          <MenuSeparator />
          {!done && (
            <MenuItem onSelect={() => void setPlanStatus(plan.id, "done")}>
              <CheckCircle2 /> Yapıldı işaretle
            </MenuItem>
          )}
          {!cancelled && (
            <MenuItem onSelect={() => void setPlanStatus(plan.id, "cancelled")}>
              <XCircle /> İptal et
            </MenuItem>
          )}
          <MenuItem danger onSelect={() => void deletePlan(plan.id)}>
            <Trash2 /> Sil
          </MenuItem>
        </MenuContent>
      </Menu>
    </div>
  );
}
