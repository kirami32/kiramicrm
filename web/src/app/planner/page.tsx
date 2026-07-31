"use client";

import * as React from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { restrictToParentElement, restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { toast } from "sonner";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  GripVertical,
  MapPin,
  Plus,
  Route,
  Snowflake,
} from "lucide-react";
import { Page, PageBody, PageToolbar } from "@/components/shared/page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { CompanyAvatar, EmptyState, Progress, Stat } from "@/components/ui/misc";
import { PlanRow } from "@/components/shared/plan-row";
import { StatusBadge } from "@/components/shared/status";
import { SectionTitle } from "@/components/shared/page";
import { fmtDate, fmtDuration, fmtWeekday } from "@/lib/format";
import { staleCompanies } from "@/lib/selectors";
import type { Company, PlannedVisit } from "@/lib/types";
import { useCrm } from "@/lib/store";
import { useUi } from "@/lib/ui-store";
import { useToday, useTodayKey } from "@/lib/today";
import { addDays, cn, toDateKey } from "@/lib/utils";

function SortablePlan({ plan }: { plan: PlannedVisit }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: plan.id,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("relative bg-bg-elevated", isDragging && "z-10 shadow-[var(--shadow-pop)]")}
    >
      <PlanRow
        plan={plan}
        handle={
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label="Sırayı değiştir"
            className="-ml-1 shrink-0 cursor-grab touch-none rounded p-0.5 text-fg-subtle transition-colors hover:text-fg active:cursor-grabbing"
          >
            <GripVertical className="size-4" />
          </button>
        }
      />
    </div>
  );
}

export default function PlannerPage() {
  const snapshot = useCrm();
  const reorderPlans = useCrm((s) => s.reorderPlans);
  const savePlan = useCrm((s) => s.savePlan);
  const ui = useUi();

  const today = useToday();
  const todayKey = useTodayKey();
  const [dateKey, setDateKey] = React.useState(todayKey);
  const date = React.useMemo(() => new Date(`${dateKey}T12:00:00`), [dateKey]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const dayPlans = React.useMemo(
    () =>
      snapshot.plans
        .filter((p) => p.date === dateKey)
        .sort((a, b) => a.order - b.order || a.startTime.localeCompare(b.startTime)),
    [snapshot.plans, dateKey],
  );

  const done = dayPlans.filter((p) => p.status === "done").length;
  const totalMinutes = dayPlans
    .filter((p) => p.status !== "cancelled")
    .reduce((sum, p) => sum + p.durationMinutes, 0);
  const districts = [
    ...new Set(dayPlans.map((p) => snapshot.companies.find((c) => c.id === p.companyId)?.address).filter(Boolean)),
  ];

  const plannedIds = React.useMemo(
    () => new Set(dayPlans.map((p) => p.companyId)),
    [dayPlans],
  );

  const hot = React.useMemo(
    () =>
      snapshot.companies
        .filter((c) => ["interested", "proposal"].includes(c.status) && !plannedIds.has(c.id))
        .sort((a, b) => (b.dealValue ?? 0) - (a.dealValue ?? 0))
        .slice(0, 6),
    [snapshot.companies, plannedIds],
  );

  const cold = React.useMemo(
    () =>
      staleCompanies(snapshot, 21, today)
        .filter((c) => !plannedIds.has(c.id))
        .slice(0, 6),
    [snapshot, plannedIds, today],
  );

  const addToDay = async (companyId: string) => {
    const last = dayPlans.at(-1);
    const startTime = last
      ? `${String(Math.min(18, Number(last.startTime.slice(0, 2)) + 2)).padStart(2, "0")}:00`
      : "09:00";
    await savePlan({ companyId, date: dateKey, startTime });
    const company = snapshot.companies.find((c) => c.id === companyId);
    toast.success("Güne eklendi", { description: company?.name });
  };

  const onDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const ids = dayPlans.map((p) => p.id);
    const from = ids.indexOf(active.id as string);
    const to = ids.indexOf(over.id as string);
    if (from < 0 || to < 0) return;
    const next = [...ids];
    next.splice(to, 0, ...next.splice(from, 1));
    void reorderPlans(dateKey, next);
  };

  const shift = (days: number) => setDateKey(toDateKey(addDays(date, days)));

  return (
    <Page>
      <PageToolbar>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon-sm" onClick={() => shift(-1)} aria-label="Önceki gün">
            <ChevronLeft />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => shift(1)} aria-label="Sonraki gün">
            <ChevronRight />
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setDateKey(todayKey)}>
            Bugün
          </Button>
        </div>

        <Input
          type="date"
          value={dateKey}
          onChange={(e) => e.target.value && setDateKey(e.target.value)}
          className="w-40"
        />

        <div className="hidden items-baseline gap-2 md:flex">
          <span className="text-[14px] font-semibold tracking-tight capitalize">
            {fmtWeekday(date)}
          </span>
          <span className="text-[12px] text-fg-subtle">{fmtDate(date)}</span>
        </div>

        <Button
          size="sm"
          variant="primary"
          className="ml-auto"
          onClick={() => ui.openPlan({ date: dateKey })}
        >
          <Plus />
          <span className="hidden sm:inline">Ziyaret ekle</span>
        </Button>
      </PageToolbar>

      <PageBody className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div className="flex flex-col gap-4">
          {/* ---- day summary ---- */}
          <div className="grid grid-cols-2 gap-3 rounded-card border border-border bg-bg-elevated p-4 sm:grid-cols-4">
            <Stat label="Ziyaret" value={dayPlans.length} hint={`${done} tamamlandı`} />
            <Stat label="Sahada süre" value={fmtDuration(totalMinutes)} hint="mola hariç" />
            <Stat
              label="Tamamlanma"
              value={`%${dayPlans.length ? Math.round((done / dayPlans.length) * 100) : 0}`}
            />
            <Stat
              label="Bölge"
              value={districts.length}
              hint={districts.length > 2 ? "çok dağınık" : "toplu"}
            />
            <div className="col-span-2 sm:col-span-4">
              <Progress value={dayPlans.length ? (done / dayPlans.length) * 100 : 0} />
            </div>
          </div>

          {/* ---- the route ---- */}
          <section>
            <SectionTitle
              action={
                <span className="text-[11px] text-fg-subtle">
                  Sürükleyerek rota sırasını değiştir
                </span>
              }
            >
              Günün rotası
            </SectionTitle>

            <div className="overflow-hidden rounded-card border border-border bg-bg-elevated">
              {dayPlans.length === 0 ? (
                <EmptyState
                  icon={Route}
                  title="Bu gün boş"
                  description="Sağdaki önerilerden hızlıca ekle ya da yeni bir ziyaret planla."
                  action={
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => ui.openPlan({ date: dateKey })}
                    >
                      <Plus /> Ziyaret ekle
                    </Button>
                  }
                />
              ) : (
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  modifiers={[restrictToVerticalAxis, restrictToParentElement]}
                  onDragEnd={onDragEnd}
                >
                  <SortableContext
                    items={dayPlans.map((p) => p.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {dayPlans.map((p) => (
                      <SortablePlan key={p.id} plan={p} />
                    ))}
                  </SortableContext>
                </DndContext>
              )}
            </div>
          </section>
        </div>

        {/* ---- suggestions ---- */}
        <div className="flex flex-col gap-5">
          <Suggestions
            title="Sıcak fırsatlar"
            icon={Flame}
            tone="text-warning"
            hint="İlgilenen ve teklif aşamasındakiler"
            companies={hot}
            onAdd={addToDay}
          />
          <Suggestions
            title="Soğuyanlar"
            icon={Snowflake}
            tone="text-info"
            hint="21 gündür temas yok"
            companies={cold}
            onAdd={addToDay}
          />

          <div className="rounded-card border border-border bg-bg-subtle p-4">
            <p className="mb-1.5 flex items-center gap-1.5 text-[12px] font-semibold">
              <Clock className="size-3.5 text-accent" />
              Saha kuralı
            </p>
            <p className="text-[12px] leading-relaxed text-fg-muted">
              Bir güne aynı bölgeden 4–6 ziyaret koy. Bölge sayısı ikiyi geçtiğinde günün yarısı
              trafikte geçer — plan yaparken yukarıdaki “Bölge” sayısını izle.
            </p>
          </div>
        </div>
      </PageBody>
    </Page>
  );
}

function Suggestions({
  title,
  icon: Icon,
  tone,
  hint,
  companies,
  onAdd,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: string;
  hint: string;
  companies: Company[];
  onAdd: (companyId: string) => void;
}) {
  const openDetail = useUi((s) => s.openDetail);

  return (
    <section>
      <SectionTitle action={<span className="text-[11px] text-fg-subtle">{hint}</span>}>
        <span className="flex items-center gap-1.5">
          <Icon className={cn("size-3.5", tone)} />
          {title}
        </span>
      </SectionTitle>

      <div className="overflow-hidden rounded-card border border-border bg-bg-elevated">
        {companies.length === 0 ? (
          <p className="px-3 py-5 text-center text-[12px] text-fg-subtle">Şu an bir şey yok.</p>
        ) : (
          companies.map((company) => {
            return (
              <div
                key={company.id}
                className="group flex items-center gap-2.5 border-b border-border px-3 py-2 last:border-b-0 hover:bg-bg-hover"
              >
                <CompanyAvatar name={company.name} size={26} />
                <button
                  type="button"
                  onClick={() => openDetail(company.id)}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="truncate text-[13px] font-medium">{company.name}</p>
                  <p className="flex items-center gap-1 truncate text-[11px] text-fg-subtle">
                    <MapPin className="size-3 shrink-0" />
                    {company.address || company.sector}
                  </p>
                </button>
                <StatusBadge status={company.status} showDot={false} />
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label="Güne ekle"
                  onClick={() => onAdd(company.id)}
                >
                  <Plus />
                </Button>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
