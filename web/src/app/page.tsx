"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  ClipboardPlus,
  Flame,
  Percent,
  Plus,
  Route,
  Snowflake,
  Sunrise,
  Target,
  TrendingUp,
} from "lucide-react";
import { PageBody } from "@/components/shared/page";
import { KpiCard } from "@/components/dashboard/kpi";
import { FunnelStrip } from "@/components/dashboard/funnel-strip";
import { PlanRow } from "@/components/shared/plan-row";
import { TaskRow } from "@/components/shared/task-row";
import { ActivityTimeline } from "@/components/shared/activity-timeline";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CompanyAvatar, EmptyState, Progress } from "@/components/ui/misc";
import { StatusBadge } from "@/components/shared/status";
import { CUSTOMER_GOAL } from "@/lib/constants";
import { fmtDate, fmtMoney, fmtPercent, fmtRelative, fmtWeekday } from "@/lib/format";
import { dashboardMetrics, staleCompanies } from "@/lib/selectors";
import { useCrm } from "@/lib/store";
import { useUi } from "@/lib/ui-store";
import { useToday } from "@/lib/today";
import { addDays, toDateKey } from "@/lib/utils";

function Panel({
  title,
  action,
  children,
  className,
}: {
  title: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={className}>
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-[13px] font-semibold tracking-tight">{title}</h2>
        {action}
      </div>
      <div className="overflow-hidden rounded-card border border-border bg-bg-elevated">
        {children}
      </div>
    </section>
  );
}

function greeting(now: Date) {
  const h = now.getHours();
  if (h < 6) return "İyi geceler";
  if (h < 12) return "Günaydın";
  if (h < 18) return "İyi günler";
  return "İyi akşamlar";
}

export default function DashboardPage() {
  const router = useRouter();
  const snapshot = useCrm();
  const ui = useUi();
  const today = useToday();

  const m = React.useMemo(() => dashboardMetrics(snapshot, today), [snapshot, today]);
  const stale = React.useMemo(
    () => staleCompanies(snapshot, 21, today).slice(0, 5),
    [snapshot, today],
  );
  const recent = React.useMemo(
    () => [...snapshot.activities].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 12),
    [snapshot.activities],
  );

  const todayKey = toDateKey(today);
  const tomorrowKey = toDateKey(addDays(today, 1));

  const urgentTasks = [...m.overdueTasks, ...m.openTasks.filter((t) => t.dueDate === todayKey)]
    .filter((t, i, arr) => arr.findIndex((x) => x.id === t.id) === i)
    .slice(0, 6);

  const visitDelta = m.visitsThisWeek - m.visitsLastWeek;
  const lastVisit = [...snapshot.visits].sort((a, b) => b.visitDate.localeCompare(a.visitDate))[0];

  return (
    <PageBody className="flex flex-col gap-5">
      {/* ---------------- greeting ---------------- */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold tracking-tight">{greeting(today)} 👋</h1>
          <p className="mt-0.5 text-[13px] text-fg-muted">
            {fmtWeekday(today)} · {fmtDate(today)} ·{" "}
            {m.todayPlans.length > 0 ? (
              <>
                bugün <strong className="font-semibold text-fg">{m.todayPlans.length}</strong>{" "}
                ziyaretin var
              </>
            ) : (
              "bugün için planlanmış ziyaret yok"
            )}
          </p>
        </div>
        <div className="flex gap-1.5">
          <Button variant="secondary" onClick={() => ui.openPlan({ date: todayKey })}>
            <Plus /> Ziyaret planla
          </Button>
          <Button variant="primary" onClick={() => ui.openVisit({})}>
            <ClipboardPlus /> Rapor yaz
          </Button>
        </div>
      </div>

      {/* ---------------- KPIs ---------------- */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={Route}
          label="Bugünkü ziyaretler"
          value={`${m.todayDone}/${m.todayPlans.length}`}
          sub="tamamlandı"
          tone="accent"
          progress={m.todayPlans.length ? (m.todayDone / m.todayPlans.length) * 100 : 0}
          onClick={() => router.push("/planner")}
        />
        <KpiCard
          icon={Sunrise}
          label="Yarın"
          value={m.tomorrowPlans.length}
          sub="planlı ziyaret"
          onClick={() => router.push("/calendar")}
        />
        <KpiCard
          icon={CalendarCheck}
          label="Haftalık tamamlanma"
          value={fmtPercent(m.completionRate)}
          sub={`${m.weekDone}/${m.weekPlans.length} ziyaret`}
          tone={m.completionRate >= 70 ? "success" : "warning"}
          progress={m.completionRate}
          trend={{ value: visitDelta, label: "Geçen haftaya göre ziyaret farkı" }}
        />
        <KpiCard
          icon={Percent}
          label="Dönüşüm oranı"
          value={fmtPercent(m.conversionRate)}
          sub={`${m.customers} kazanıldı · ${m.lost} kayıp`}
          tone="success"
          progress={m.conversionRate}
        />
      </div>

      {/* ---------------- funnel ---------------- */}
      <FunnelStrip companies={snapshot.companies} />

      {/* ---------------- goal + money ---------------- */}
      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-card border border-border bg-bg-elevated p-4">
          <div className="mb-2 flex items-center gap-2">
            <Target className="size-3.5 text-accent" />
            <span className="text-[11px] font-medium tracking-wide text-fg-muted uppercase">
              İlk 100 müşteri
            </span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[26px] leading-none font-semibold tabular-nums">
              {m.customers}
            </span>
            <span className="text-[13px] text-fg-subtle">/ {CUSTOMER_GOAL}</span>
          </div>
          <Progress value={m.goalProgress} className="mt-3" />
          <p className="mt-2 text-[12px] text-fg-muted">
            Hedefe {CUSTOMER_GOAL - m.customers} müşteri kaldı.
          </p>
        </div>

        <div className="rounded-card border border-border bg-bg-elevated p-4">
          <div className="mb-2 flex items-center gap-2">
            <TrendingUp className="size-3.5 text-success" />
            <span className="text-[11px] font-medium tracking-wide text-fg-muted uppercase">
              Kazanılan aylık gelir
            </span>
          </div>
          <span className="text-[26px] leading-none font-semibold tabular-nums">
            {fmtMoney(m.wonValue, true)}
          </span>
          <p className="mt-2 text-[12px] text-fg-muted">
            {m.customers} müşteriden aylık tekrarlayan gelir.
          </p>
        </div>

        <div className="rounded-card border border-border bg-bg-elevated p-4">
          <div className="mb-2 flex items-center gap-2">
            <Flame className="size-3.5 text-warning" />
            <span className="text-[11px] font-medium tracking-wide text-fg-muted uppercase">
              Açık pipeline
            </span>
          </div>
          <span className="text-[26px] leading-none font-semibold tabular-nums">
            {fmtMoney(m.pipelineValue, true)}
          </span>
          <p className="mt-2 text-[12px] text-fg-muted">
            Ağırlıklı beklenti {fmtMoney(m.weightedValue, true)} · {m.interested} ilgilenen,{" "}
            {m.proposals} teklif
          </p>
        </div>
      </div>

      {/* ---------------- main grid ---------------- */}
      <div className="grid gap-5 xl:grid-cols-[1.25fr_1fr]">
        <div className="flex flex-col gap-5">
          <Panel
            title={
              <>
                <Route className="size-3.5 text-accent" />
                Bugünün rotası
                <Badge>{m.todayPlans.length}</Badge>
              </>
            }
            action={
              <Link href="/planner" className="text-[12px] font-medium text-accent hover:underline">
                Planlayıcı
              </Link>
            }
          >
            {m.todayPlans.length === 0 ? (
              <EmptyState
                icon={CalendarDays}
                title="Bugün için ziyaret planlanmamış"
                description="Sahaya çıkmadan önce günü planla — plansız gün, satışsız gündür."
                action={
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => ui.openPlan({ date: todayKey })}
                  >
                    <Plus /> Ziyaret planla
                  </Button>
                }
              />
            ) : (
              m.todayPlans.map((p) => <PlanRow key={p.id} plan={p} />)
            )}
          </Panel>

          <Panel
            title={
              <>
                <Sunrise className="size-3.5 text-info" />
                Yarın
                <Badge>{m.tomorrowPlans.length}</Badge>
              </>
            }
            action={
              <Button size="xs" variant="ghost" onClick={() => ui.openPlan({ date: tomorrowKey })}>
                <Plus /> Ekle
              </Button>
            }
          >
            {m.tomorrowPlans.length === 0 ? (
              <EmptyState icon={CalendarDays} title="Yarın boş" description="Bugünden doldur." />
            ) : (
              m.tomorrowPlans.map((p) => <PlanRow key={p.id} plan={p} dense />)
            )}
          </Panel>

          {stale.length > 0 && (
            <Panel
              title={
                <>
                  <Snowflake className="size-3.5 text-info" />
                  Soğuyan firmalar
                  <Badge variant="warning">{stale.length}</Badge>
                </>
              }
              action={<span className="text-[11px] text-fg-subtle">21 gündür temas yok</span>}
            >
              {stale.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center gap-3 border-b border-border px-3 py-2 last:border-b-0"
                >
                  <CompanyAvatar name={c.name} size={26} />
                  <button
                    type="button"
                    onClick={() => ui.openDetail(c.id)}
                    className="min-w-0 flex-1 truncate text-left text-[13px] font-medium hover:text-accent"
                  >
                    {c.name}
                  </button>
                  <StatusBadge status={c.status} showDot={false} />
                  <Button size="xs" variant="ghost" onClick={() => ui.openPlan({ companyId: c.id })}>
                    Planla <ArrowRight />
                  </Button>
                </div>
              ))}
            </Panel>
          )}
        </div>

        <div className="flex flex-col gap-5">
          <Panel
            title={
              <>
                Acil görevler
                {m.overdueTasks.length > 0 && (
                  <Badge variant="danger">{m.overdueTasks.length} geciken</Badge>
                )}
              </>
            }
            action={
              <Link href="/tasks" className="text-[12px] font-medium text-accent hover:underline">
                Tümü
              </Link>
            }
          >
            {urgentTasks.length === 0 ? (
              <EmptyState icon={CalendarCheck} title="Geciken görev yok" description="Temiz." />
            ) : (
              urgentTasks.map((t) => <TaskRow key={t.id} task={t} />)
            )}
          </Panel>

          <section>
            <div className="mb-2 flex items-center justify-between gap-3">
              <h2 className="text-[13px] font-semibold tracking-tight">Son hareketler</h2>
              <Link href="/timeline" className="text-[12px] font-medium text-accent hover:underline">
                Tümü
              </Link>
            </div>
            <div className="rounded-card border border-border bg-bg-elevated p-4">
              <ActivityTimeline activities={recent} showCompany />
            </div>
          </section>

          {m.weekPlans.length > 0 && (
            <section>
              <h2 className="mb-2 text-[13px] font-semibold tracking-tight">Bu hafta</h2>
              <div className="rounded-card border border-border bg-bg-elevated p-4">
                <div className="mb-3 flex items-baseline justify-between">
                  <span className="text-[13px] text-fg-muted">
                    {m.weekDone} / {m.weekPlans.length} ziyaret tamamlandı
                  </span>
                  <span className="text-[13px] font-semibold tabular-nums">
                    {fmtPercent(m.completionRate)}
                  </span>
                </div>
                <Progress value={m.completionRate} />
                <p className="mt-3 text-[12px] text-fg-subtle">
                  Son ziyaret raporu {lastVisit ? fmtRelative(lastVisit.visitDate) : "yok"}.
                </p>
              </div>
            </section>
          )}
        </div>
      </div>
    </PageBody>
  );
}
