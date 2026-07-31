"use client";

import * as React from "react";
import {
  ArrowRight,
  Building2,
  CalendarPlus,
  CalendarX,
  Check,
  CircleDashed,
  ClipboardCheck,
  Mail,
  Phone,
  StickyNote,
  type LucideIcon,
} from "lucide-react";
import type { Activity, ActivityType } from "@/lib/types";
import { fmtRelative, fmtTime } from "@/lib/format";
import { useUi } from "@/lib/ui-store";
import { useCrm } from "@/lib/store";
import { useToday } from "@/lib/today";
import { addDays, cn, toDateKey } from "@/lib/utils";
import { EmptyState } from "@/components/ui/misc";

const ICONS: Record<ActivityType, { icon: LucideIcon; tone: string }> = {
  company_created: { icon: Building2, tone: "text-fg-muted bg-bg-inset" },
  status_changed: { icon: ArrowRight, tone: "text-accent bg-accent-subtle" },
  visit_planned: { icon: CalendarPlus, tone: "text-info bg-info-subtle" },
  visit_completed: { icon: ClipboardCheck, tone: "text-success bg-success-subtle" },
  visit_cancelled: { icon: CalendarX, tone: "text-danger bg-danger-subtle" },
  note_added: { icon: StickyNote, tone: "text-fg-muted bg-bg-inset" },
  task_created: { icon: CircleDashed, tone: "text-fg-muted bg-bg-inset" },
  task_completed: { icon: Check, tone: "text-success bg-success-subtle" },
  call: { icon: Phone, tone: "text-info bg-info-subtle" },
  email: { icon: Mail, tone: "text-info bg-info-subtle" },
};

function dayLabel(key: string, today: Date) {
  if (key === toDateKey(today)) return "Bugün";
  if (key === toDateKey(addDays(today, -1))) return "Dün";
  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${key}T12:00:00`));
}

export function ActivityTimeline({
  activities,
  showCompany = false,
  emptyTitle = "Henüz hareket yok",
  emptyDescription,
  className,
}: {
  activities: Activity[];
  showCompany?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
}) {
  const companies = useCrm((s) => s.companies);
  const openDetail = useUi((s) => s.openDetail);
  const today = useToday();

  const groups = React.useMemo(() => {
    const map = new Map<string, Activity[]>();
    for (const a of activities) {
      const key = toDateKey(a.at);
      const list = map.get(key);
      if (list) list.push(a);
      else map.set(key, [a]);
    }
    return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [activities]);

  if (activities.length === 0) {
    return (
      <EmptyState icon={CircleDashed} title={emptyTitle} description={emptyDescription} />
    );
  }

  return (
    <div className={cn("flex flex-col gap-5", className)}>
      {groups.map(([day, items]) => (
        <div key={day}>
          <div className="mb-2 flex items-center gap-2.5">
            <span className="text-[11px] font-semibold tracking-wide text-fg-subtle uppercase">
              {dayLabel(day, today)}
            </span>
            <span className="h-px flex-1 bg-border" />
            <span className="text-[11px] text-fg-subtle">{items.length}</span>
          </div>

          <ol className="relative flex flex-col">
            {/* one continuous rail behind the icons */}
            <span
              aria-hidden
              className="absolute top-3 bottom-3 left-[11px] w-px bg-border"
            />
            {items.map((a) => {
              const { icon: Icon, tone } = ICONS[a.type];
              const company = companies.find((c) => c.id === a.companyId);
              return (
                <li key={a.id} className="relative flex gap-3 py-1.5">
                  <span
                    className={cn(
                      "z-10 mt-0.5 flex size-[23px] shrink-0 items-center justify-center rounded-full ring-4 ring-bg",
                      tone,
                    )}
                  >
                    <Icon className="size-3" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <p className="text-[13px] font-medium text-fg">{a.title}</p>
                      <span className="text-[11px] text-fg-subtle" title={fmtRelative(a.at)}>
                        {fmtTime(a.at)}
                      </span>
                    </div>
                    {a.description && (
                      <p className="mt-0.5 text-[12px] text-fg-muted">{a.description}</p>
                    )}
                    {showCompany && company && (
                      <button
                        type="button"
                        onClick={() => openDetail(company.id)}
                        className="mt-1 text-[11px] font-medium text-accent hover:underline"
                      >
                        {company.name}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      ))}
    </div>
  );
}
