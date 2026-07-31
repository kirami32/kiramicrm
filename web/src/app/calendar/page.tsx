"use client";

import * as React from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  pointerWithin,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { toast } from "sonner";
import { CalendarPlus, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Page, PageBody, PageToolbar } from "@/components/shared/page";
import { Button } from "@/components/ui/button";
import { PlanRow } from "@/components/shared/plan-row";
import { PURPOSE_META } from "@/lib/constants";
import { fmtMonthYear, fmtWeekdayShort } from "@/lib/format";
import type { PlannedVisit } from "@/lib/types";
import { useCrm } from "@/lib/store";
import { useUi } from "@/lib/ui-store";
import { useToday, useTodayKey } from "@/lib/today";
import { addDays, cn, startOfMonth, startOfWeek, toDateKey } from "@/lib/utils";

const WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

function useCompanyName() {
  const companies = useCrm((s) => s.companies);
  return React.useCallback(
    (id: string) => companies.find((c) => c.id === id),
    [companies],
  );
}

function Chip({ plan, compact = false }: { plan: PlannedVisit; compact?: boolean }) {
  const getCompany = useCompanyName();
  const company = getCompany(plan.companyId);
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: plan.id });
  const openPlan = useUi((s) => s.openPlan);

  if (!company) return null;
  const done = plan.status === "done";
  const cancelled = plan.status === "cancelled";

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      role="button"
      tabIndex={0}
      onClick={() => openPlan({ planId: plan.id })}
      onKeyDown={(e) => e.key === "Enter" && openPlan({ planId: plan.id })}
      title={`${plan.startTime} · ${company.name} · ${PURPOSE_META[plan.purpose].label}`}
      className={cn(
        "flex cursor-grab touch-none items-center gap-1 rounded border-l-2 bg-bg-elevated px-1.5 py-[3px] text-[11px] transition-colors hover:bg-bg-hover active:cursor-grabbing",
        done && "opacity-60",
        cancelled && "line-through opacity-40",
        isDragging && "opacity-30",
        compact ? "leading-tight" : "",
      )}
      style={{
        borderLeftColor: `var(--${
          company.status === "customer"
            ? "success"
            : company.status === "proposal"
              ? "accent"
              : company.status === "interested"
                ? "warning"
                : company.status === "lost"
                  ? "danger"
                  : "info"
        })`,
      }}
    >
      <span className="shrink-0 font-medium text-fg-subtle tabular-nums">{plan.startTime}</span>
      <span className="truncate text-fg">{company.name}</span>
    </div>
  );
}

function DayCell({
  date,
  plans,
  inMonth,
}: {
  date: Date;
  plans: PlannedVisit[];
  inMonth: boolean;
}) {
  const key = toDateKey(date);
  const { setNodeRef, isOver } = useDroppable({ id: key });
  const openPlan = useUi((s) => s.openPlan);
  const today = useTodayKey() === key;

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "group relative flex min-h-[112px] flex-col gap-1 border-r border-b border-border p-1.5 transition-colors",
        !inMonth && "bg-bg-subtle/60",
        isOver && "bg-accent-subtle",
      )}
    >
      <div className="flex items-center justify-between">
        <span
          className={cn(
            "flex size-5 items-center justify-center rounded-full text-[11px] font-medium tabular-nums",
            today
              ? "bg-accent text-fg-onaccent"
              : inMonth
                ? "text-fg-muted"
                : "text-fg-subtle",
          )}
        >
          {date.getDate()}
        </span>
        <button
          type="button"
          onClick={() => openPlan({ date: key })}
          aria-label="Bu güne ziyaret ekle"
          className="rounded p-0.5 text-fg-subtle opacity-0 transition-opacity group-hover:opacity-100 hover:text-fg focus-visible:opacity-100"
        >
          <Plus className="size-3.5" />
        </button>
      </div>

      <div className="flex flex-col gap-1 overflow-hidden">
        {plans.slice(0, 4).map((p) => (
          <Chip key={p.id} plan={p} compact />
        ))}
        {plans.length > 4 && (
          <span className="px-1 text-[10px] text-fg-subtle">+{plans.length - 4} daha</span>
        )}
      </div>
    </div>
  );
}

export default function CalendarPage() {
  const plans = useCrm((s) => s.plans);
  const movePlan = useCrm((s) => s.movePlan);
  const ui = useUi();

  const today = useToday();
  const [cursor, setCursor] = React.useState(today);
  const [view, setView] = React.useState<"month" | "week">("month");
  const [dragging, setDragging] = React.useState<PlannedVisit | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  const byDay = React.useMemo(() => {
    const map = new Map<string, PlannedVisit[]>();
    for (const p of plans) {
      const list = map.get(p.date);
      if (list) list.push(p);
      else map.set(p.date, [p]);
    }
    for (const list of map.values()) list.sort((a, b) => a.startTime.localeCompare(b.startTime));
    return map;
  }, [plans]);

  const days = React.useMemo(() => {
    if (view === "week") {
      const start = startOfWeek(cursor);
      return Array.from({ length: 7 }, (_, i) => addDays(start, i));
    }
    const start = startOfWeek(startOfMonth(cursor));
    return Array.from({ length: 42 }, (_, i) => addDays(start, i));
  }, [cursor, view]);

  const shift = (dir: number) => {
    setCursor((c) => {
      const next = new Date(c);
      if (view === "week") next.setDate(next.getDate() + dir * 7);
      else next.setMonth(next.getMonth() + dir);
      return next;
    });
  };

  const onDragEnd = (e: DragEndEvent) => {
    document.body.classList.remove("dnd-dragging");
    setDragging(null);
    const target = e.over?.id as string | undefined;
    const plan = plans.find((p) => p.id === e.active.id);
    if (!target || !plan || plan.date === target) return;

    const previous = plan.date;
    void movePlan(plan.id, target);
    toast.success("Ziyaret taşındı", {
      description: new Intl.DateTimeFormat("tr-TR", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }).format(new Date(`${target}T12:00:00`)),
      action: { label: "Geri al", onClick: () => void movePlan(plan.id, previous) },
    });
  };

  const monthCount = days.filter(
    (d) => view === "week" || d.getMonth() === cursor.getMonth(),
  ).reduce((sum, d) => sum + (byDay.get(toDateKey(d))?.length ?? 0), 0);

  return (
    <Page>
      <PageToolbar>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon-sm" onClick={() => shift(-1)} aria-label="Önceki">
            <ChevronLeft />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => shift(1)} aria-label="Sonraki">
            <ChevronRight />
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setCursor(today)}>
            Bugün
          </Button>
        </div>

        <h2 className="text-[14px] font-semibold tracking-tight capitalize">
          {fmtMonthYear(cursor)}
        </h2>
        <span className="text-[12px] text-fg-subtle">{monthCount} ziyaret</span>

        <div className="ml-auto flex items-center gap-1.5">
          <div className="flex overflow-hidden rounded-md border border-border">
            {(["month", "week"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={cn(
                  "h-7 px-2.5 text-[12px] font-medium transition-colors",
                  view === v ? "bg-bg-active text-fg" : "text-fg-muted hover:bg-bg-hover",
                  v === "week" && "border-l border-border",
                )}
              >
                {v === "month" ? "Ay" : "Hafta"}
              </button>
            ))}
          </div>
          <Button size="sm" variant="primary" onClick={() => ui.openPlan({})}>
            <CalendarPlus />
            <span className="hidden sm:inline">Ziyaret planla</span>
          </Button>
        </div>
      </PageToolbar>

      <DndContext
        sensors={sensors}
        collisionDetection={pointerWithin}
        onDragStart={(e: DragStartEvent) => {
          document.body.classList.add("dnd-dragging");
          setDragging(plans.find((p) => p.id === e.active.id) ?? null);
        }}
        onDragEnd={onDragEnd}
        onDragCancel={() => {
          document.body.classList.remove("dnd-dragging");
          setDragging(null);
        }}
      >
        {view === "month" ? (
          <PageBody padded={false} className="flex flex-col">
            <div className="grid shrink-0 grid-cols-7 border-b border-border bg-bg-subtle">
              {WEEKDAYS.map((d) => (
                <div
                  key={d}
                  className="border-r border-border px-2 py-1.5 text-[11px] font-medium text-fg-subtle last:border-r-0"
                >
                  {d}
                </div>
              ))}
            </div>
            <div className="grid flex-1 grid-cols-7 border-l border-border">
              {days.map((d) => (
                <DayCell
                  key={toDateKey(d)}
                  date={d}
                  plans={byDay.get(toDateKey(d)) ?? []}
                  inMonth={d.getMonth() === cursor.getMonth()}
                />
              ))}
            </div>
          </PageBody>
        ) : (
          <PageBody className="flex flex-col gap-4">
            {days.map((d) => {
              const key = toDateKey(d);
              const dayPlans = byDay.get(key) ?? [];
              return <WeekDay key={key} date={d} plans={dayPlans} />;
            })}
          </PageBody>
        )}

        <DragOverlay>
          {dragging && (
            <div className="rotate-1 rounded border border-accent-border bg-bg-elevated px-2 py-1 text-[11px] shadow-[var(--shadow-pop)]">
              {dragging.startTime}
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </Page>
  );
}

function WeekDay({ date, plans }: { date: Date; plans: PlannedVisit[] }) {
  const key = toDateKey(date);
  const { setNodeRef, isOver } = useDroppable({ id: key });
  const openPlan = useUi((s) => s.openPlan);
  const today = useTodayKey() === key;

  return (
    <section>
      <div className="mb-2 flex items-center gap-2">
        <span
          className={cn(
            "flex size-6 items-center justify-center rounded-md text-[12px] font-semibold tabular-nums",
            today ? "bg-accent text-fg-onaccent" : "bg-bg-inset text-fg-muted",
          )}
        >
          {date.getDate()}
        </span>
        <h3 className="text-[13px] font-semibold capitalize">{fmtWeekdayShort(date)}</h3>
        <span className="text-[12px] text-fg-subtle">{plans.length} ziyaret</span>
        <Button size="xs" variant="ghost" className="ml-auto" onClick={() => openPlan({ date: key })}>
          <Plus /> Ekle
        </Button>
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          "overflow-hidden rounded-card border border-border bg-bg-elevated transition-colors",
          isOver && "border-accent bg-accent-subtle/30",
        )}
      >
        {plans.length === 0 ? (
          <p className="px-3 py-5 text-center text-[12px] text-fg-subtle">Boş gün</p>
        ) : (
          plans.map((p) => <PlanRow key={p.id} plan={p} dense />)
        )}
      </div>
    </section>
  );
}
