"use client";

import * as React from "react";
import { AlertTriangle, ArrowRight, Clock, Lightbulb, Pencil, User } from "lucide-react";
import type { VisitReport } from "@/lib/types";
import { PURPOSE_META } from "@/lib/constants";
import { fmtDate, fmtDuration, fmtTime } from "@/lib/format";
import { useCrm } from "@/lib/store";
import { useUi } from "@/lib/ui-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CompanyAvatar } from "@/components/ui/misc";
import { ProbabilityBar, ScoreMeter } from "@/components/shared/status";
import { cn } from "@/lib/utils";

export function VisitCard({
  visit,
  showCompany = true,
  className,
}: {
  visit: VisitReport;
  showCompany?: boolean;
  className?: string;
}) {
  const company = useCrm((s) => s.companies.find((c) => c.id === visit.companyId));
  const openVisit = useUi((s) => s.openVisit);
  const openDetail = useUi((s) => s.openDetail);

  return (
    <article
      className={cn(
        "group rounded-card border border-border bg-bg-elevated p-4 transition-colors hover:border-border-strong",
        className,
      )}
    >
      <header className="flex items-start gap-3">
        {showCompany && company && <CompanyAvatar name={company.name} size={32} />}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {showCompany && company ? (
              <button
                type="button"
                onClick={() => openDetail(company.id)}
                className="truncate text-[14px] font-semibold tracking-tight hover:text-accent"
              >
                {company.name}
              </button>
            ) : (
              <span className="text-[14px] font-semibold tracking-tight">
                {PURPOSE_META[visit.purpose].label}
              </span>
            )}
            {showCompany && <Badge>{PURPOSE_META[visit.purpose].short}</Badge>}
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[12px] text-fg-muted">
            <span>
              {fmtDate(visit.visitDate)} · {fmtTime(visit.visitDate)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3" />
              {fmtDuration(visit.durationMinutes)}
            </span>
            {visit.metPerson && (
              <span className="inline-flex items-center gap-1">
                <User className="size-3" />
                {visit.metPerson}
              </span>
            )}
          </div>
        </div>

        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Raporu düzenle"
          className="opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
          onClick={() => openVisit({ visitId: visit.id })}
        >
          <Pencil />
        </Button>
      </header>

      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
        <ScoreMeter value={visit.score} />
        <ProbabilityBar value={visit.probability} />
      </div>

      {visit.summary && (
        <p className="mt-3 text-[13px] leading-relaxed text-fg-muted">{visit.summary}</p>
      )}

      {(visit.problems || visit.opportunities) && (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {visit.problems && (
            <div className="rounded-lg border border-border bg-bg-subtle p-2.5">
              <p className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-warning">
                <AlertTriangle className="size-3" /> Problemler
              </p>
              <p className="text-[12px] leading-relaxed text-fg-muted">{visit.problems}</p>
            </div>
          )}
          {visit.opportunities && (
            <div className="rounded-lg border border-border bg-bg-subtle p-2.5">
              <p className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-success">
                <Lightbulb className="size-3" /> Fırsatlar
              </p>
              <p className="text-[12px] leading-relaxed text-fg-muted">{visit.opportunities}</p>
            </div>
          )}
        </div>
      )}

      {visit.nextAction && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-accent-border bg-accent-subtle/60 px-2.5 py-2">
          <ArrowRight className="mt-0.5 size-3.5 shrink-0 text-accent" />
          <p className="text-[12px] leading-relaxed text-fg">
            <span className="font-medium text-accent">Sonraki adım: </span>
            {visit.nextAction}
            {visit.nextVisitDate && (
              <span className="text-fg-muted"> · {fmtDate(visit.nextVisitDate)}</span>
            )}
          </p>
        </div>
      )}

      {visit.notes && (
        <p className="mt-3 border-t border-border pt-2.5 text-[12px] whitespace-pre-line text-fg-subtle">
          {visit.notes}
        </p>
      )}
    </article>
  );
}
