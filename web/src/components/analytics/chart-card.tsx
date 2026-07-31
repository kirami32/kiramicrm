"use client";

import * as React from "react";
import { BarChart3, Table2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Series {
  key: string;
  label: string;
  color: string;
}

/**
 * Every chart ships with a table view — identity and value must never depend
 * on colour alone. The legend is always rendered for two or more series.
 */
export function ChartCard<T extends object>({
  title,
  subtitle,
  series,
  rows,
  rowLabel,
  labelKey,
  format = (v) => String(v),
  height = 220,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  series: Series[];
  rows: T[];
  rowLabel: string;
  labelKey: keyof T & string;
  format?: (value: string | number) => string;
  height?: number;
  children: React.ReactNode;
  className?: string;
}) {
  const [asTable, setAsTable] = React.useState(false);

  return (
    <section
      className={cn("flex flex-col rounded-card border border-border bg-bg-elevated p-4", className)}
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[13px] font-semibold tracking-tight">{title}</h2>
          {subtitle && <p className="mt-0.5 text-[12px] text-fg-muted">{subtitle}</p>}
        </div>

        <div className="flex shrink-0 overflow-hidden rounded-md border border-border">
          <button
            type="button"
            onClick={() => setAsTable(false)}
            aria-label="Grafik görünümü"
            aria-pressed={!asTable}
            className={cn(
              "flex size-6 items-center justify-center transition-colors",
              !asTable ? "bg-bg-active text-fg" : "text-fg-subtle hover:bg-bg-hover",
            )}
          >
            <BarChart3 className="size-3" />
          </button>
          <button
            type="button"
            onClick={() => setAsTable(true)}
            aria-label="Tablo görünümü"
            aria-pressed={asTable}
            className={cn(
              "flex size-6 items-center justify-center border-l border-border transition-colors",
              asTable ? "bg-bg-active text-fg" : "text-fg-subtle hover:bg-bg-hover",
            )}
          >
            <Table2 className="size-3" />
          </button>
        </div>
      </div>

      {/* Legend — always present for two or more series. */}
      {series.length > 1 && !asTable && (
        <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1">
          {series.map((s) => (
            <span key={s.key} className="flex items-center gap-1.5 text-[11px] text-fg-muted">
              <span
                aria-hidden
                className="size-2 rounded-[2px]"
                style={{ background: s.color }}
              />
              {s.label}
            </span>
          ))}
        </div>
      )}

      {asTable ? (
        <div className="overflow-x-auto" style={{ maxHeight: height + 40 }}>
          <table className="w-full border-collapse text-[12px]">
            <thead className="sticky top-0 bg-bg-elevated">
              <tr className="border-b border-border text-left">
                <th className="py-1.5 pr-3 font-medium text-fg-subtle">{rowLabel}</th>
                {series.map((s) => (
                  <th key={s.key} className="py-1.5 pr-3 text-right font-medium text-fg-subtle">
                    {s.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => {
                const cells = row as Record<string, string | number>;
                return (
                  <tr key={i} className="border-b border-border last:border-b-0">
                    <td className="py-1.5 pr-3 whitespace-nowrap text-fg">
                      {String(cells[labelKey])}
                    </td>
                    {series.map((s) => (
                      <td key={s.key} className="py-1.5 pr-3 text-right text-fg-muted tabular-nums">
                        {format(cells[s.key] ?? 0)}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ height }}>{children}</div>
      )}
    </section>
  );
}

/** Shared tooltip so every chart speaks with the same voice. */
export function ChartTooltip({
  active,
  payload,
  label,
  suffix = "",
}: {
  active?: boolean;
  payload?: { name?: string; value?: number | string; color?: string; dataKey?: string }[];
  label?: string | number;
  suffix?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-bg-elevated px-2.5 py-1.5 shadow-[var(--shadow-pop)]">
      {label !== undefined && (
        <p className="mb-1 text-[11px] font-medium text-fg">{String(label)}</p>
      )}
      {payload.map((p, i) => (
        <p key={i} className="flex items-center gap-1.5 text-[11px] text-fg-muted">
          <span
            aria-hidden
            className="size-2 rounded-[2px]"
            style={{ background: p.color }}
          />
          {p.name}
          <span className="ml-auto pl-3 font-medium text-fg tabular-nums">
            {p.value}
            {suffix}
          </span>
        </p>
      ))}
    </div>
  );
}
