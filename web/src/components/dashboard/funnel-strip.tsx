"use client";

import * as React from "react";
import Link from "next/link";
import { PIPELINE_STAGES, STATUS_META } from "@/lib/constants";
import type { Company } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * The whole pipeline in one strip. Segment width is proportional to count, so
 * a fat "Aday" block next to a thin "Teklif" block is an instant diagnosis.
 */
export function FunnelStrip({ companies }: { companies: Company[] }) {
  const counts = PIPELINE_STAGES.map((stage) => ({
    stage,
    count: companies.filter((c) => c.status === stage).length,
  }));
  const total = counts.reduce((sum, c) => sum + c.count, 0) || 1;

  return (
    <div className="rounded-card border border-border bg-bg-elevated p-4">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <div className="flex items-baseline gap-2">
          <h2 className="text-[13px] font-semibold tracking-tight">Satış hunisi</h2>
          <span className="text-[12px] text-fg-muted">
            {companies.length} firma ·{" "}
            {companies.filter((c) => c.status === "lost").length} kaybedildi
          </span>
        </div>
        <Link href="/pipeline" className="text-[12px] font-medium text-accent hover:underline">
          Pipeline&apos;a git
        </Link>
      </div>

      <div className="flex h-2 gap-0.5 overflow-hidden rounded-full">
        {counts.map(({ stage, count }) => (
          <div
            key={stage}
            className={cn("h-full transition-[flex-grow] duration-500", STATUS_META[stage].dot)}
            style={{ flexGrow: Math.max(count, 0.35) }}
            title={`${STATUS_META[stage].label}: ${count}`}
          />
        ))}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-3 lg:grid-cols-5">
        {counts.map(({ stage, count }) => (
          <Link
            key={stage}
            href={`/companies?status=${stage}`}
            className="group flex flex-col gap-0.5"
          >
            <span className="flex items-center gap-1.5 text-[11px] text-fg-muted">
              <span className={cn("size-1.5 rounded-full", STATUS_META[stage].dot)} />
              <span className="truncate group-hover:text-fg">{STATUS_META[stage].label}</span>
            </span>
            <span className="text-[18px] leading-none font-semibold tabular-nums">
              {count}
              <span className="ml-1 text-[11px] font-normal text-fg-subtle">
                %{Math.round((count / total) * 100)}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
