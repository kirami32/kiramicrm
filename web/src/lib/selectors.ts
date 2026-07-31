import { CUSTOMER_GOAL } from "@/lib/constants";
import type { Company, PlannedVisit, Snapshot, TaskItem, VisitReport } from "@/lib/types";
import { addDays, startOfWeek, toDateKey } from "@/lib/utils";

export type CompanyIndex = Map<string, Company>;

export function indexCompanies(companies: Company[]): CompanyIndex {
  return new Map(companies.map((c) => [c.id, c]));
}

export interface DashboardMetrics {
  todayPlans: PlannedVisit[];
  tomorrowPlans: PlannedVisit[];
  weekPlans: PlannedVisit[];
  todayDone: number;
  weekDone: number;
  /** % of this week's planned visits already completed */
  completionRate: number;
  /** % of touched companies that became customers */
  conversionRate: number;
  totalCompanies: number;
  interested: number;
  proposals: number;
  customers: number;
  lost: number;
  leads: number;
  contacted: number;
  pipelineValue: number;
  wonValue: number;
  weightedValue: number;
  overdueTasks: TaskItem[];
  openTasks: TaskItem[];
  goalProgress: number;
  avgScore: number;
  visitsThisWeek: number;
  visitsLastWeek: number;
}

export function dashboardMetrics(s: Snapshot, today = new Date()): DashboardMetrics {
  const todayKey = toDateKey(today);
  const tomorrowKey = toDateKey(addDays(today, 1));
  const weekStart = startOfWeek(today);
  const weekEnd = addDays(weekStart, 7);

  const active = (p: PlannedVisit) => p.status !== "cancelled";
  const inWeek = (key: string) => {
    const d = new Date(`${key}T12:00:00`);
    return d >= weekStart && d < weekEnd;
  };

  const todayPlans = s.plans
    .filter((p) => p.date === todayKey && active(p))
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  const tomorrowPlans = s.plans
    .filter((p) => p.date === tomorrowKey && active(p))
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  const weekPlans = s.plans
    .filter((p) => inWeek(p.date) && active(p))
    .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`));

  const weekDone = weekPlans.filter((p) => p.status === "done").length;
  const todayDone = todayPlans.filter((p) => p.status === "done").length;

  const byStatus = (status: Company["status"]) => s.companies.filter((c) => c.status === status);
  const customers = byStatus("customer");
  const lost = byStatus("lost");
  const proposals = byStatus("proposal");
  const interested = byStatus("interested");

  // Only count companies we actually worked: a lead nobody touched is not a
  // failed conversion, it's an untouched lead.
  const decided = customers.length + lost.length;
  const conversionRate = decided === 0 ? 0 : (customers.length / decided) * 100;

  const openPipeline = s.companies.filter((c) =>
    ["contacted", "interested", "proposal"].includes(c.status),
  );
  const pipelineValue = openPipeline.reduce((sum, c) => sum + (c.dealValue ?? 0), 0);
  const wonValue = customers.reduce((sum, c) => sum + (c.dealValue ?? 0), 0);

  const weight: Record<Company["status"], number> = {
    lead: 0.05,
    contacted: 0.15,
    interested: 0.4,
    proposal: 0.7,
    customer: 1,
    lost: 0,
  };
  const weightedValue = s.companies.reduce(
    (sum, c) => sum + (c.dealValue ?? 0) * weight[c.status],
    0,
  );

  const openTasks = s.tasks
    .filter((t) => !t.done)
    .sort((a, b) => (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"));
  const overdueTasks = openTasks.filter((t) => t.dueDate && t.dueDate < todayKey);

  const lastWeekStart = addDays(weekStart, -7);
  const visitsThisWeek = s.visits.filter((v) => {
    const d = new Date(v.visitDate);
    return d >= weekStart && d < weekEnd;
  }).length;
  const visitsLastWeek = s.visits.filter((v) => {
    const d = new Date(v.visitDate);
    return d >= lastWeekStart && d < weekStart;
  }).length;

  const avgScore = s.visits.length
    ? s.visits.reduce((sum, v) => sum + v.score, 0) / s.visits.length
    : 0;

  return {
    todayPlans,
    tomorrowPlans,
    weekPlans,
    todayDone,
    weekDone,
    completionRate: weekPlans.length ? (weekDone / weekPlans.length) * 100 : 0,
    conversionRate,
    totalCompanies: s.companies.length,
    interested: interested.length,
    proposals: proposals.length,
    customers: customers.length,
    lost: lost.length,
    leads: byStatus("lead").length,
    contacted: byStatus("contacted").length,
    pipelineValue,
    wonValue,
    weightedValue,
    overdueTasks,
    openTasks,
    goalProgress: (customers.length / CUSTOMER_GOAL) * 100,
    avgScore,
    visitsThisWeek,
    visitsLastWeek,
  };
}

/** Everything that ever happened to a company, newest first. */
export function companyTimeline(s: Snapshot, companyId: string) {
  return s.activities
    .filter((a) => a.companyId === companyId)
    .sort((a, b) => b.at.localeCompare(a.at));
}

export function companyVisits(s: Snapshot, companyId: string): VisitReport[] {
  return s.visits
    .filter((v) => v.companyId === companyId)
    .sort((a, b) => b.visitDate.localeCompare(a.visitDate));
}

export function companyPlans(s: Snapshot, companyId: string): PlannedVisit[] {
  return s.plans
    .filter((p) => p.companyId === companyId)
    .sort((a, b) => `${b.date}${b.startTime}`.localeCompare(`${a.date}${a.startTime}`));
}

/** Latest probability we recorded for a company, from its most recent visit. */
export function currentProbability(s: Snapshot, companyId: string): number | null {
  const [latest] = companyVisits(s, companyId);
  return latest?.probability ?? null;
}

export interface VisitTrendPoint {
  key: string;
  label: string;
  visits: number;
  planned: number;
  score: number;
}

/** Last `weeks` weeks of visit activity, oldest first. */
export function visitTrend(s: Snapshot, weeks = 8, today = new Date()): VisitTrendPoint[] {
  const thisWeekStart = startOfWeek(today);
  const points: VisitTrendPoint[] = [];

  for (let i = weeks - 1; i >= 0; i--) {
    const start = addDays(thisWeekStart, -7 * i);
    const end = addDays(start, 7);
    const inRange = s.visits.filter((v) => {
      const d = new Date(v.visitDate);
      return d >= start && d < end;
    });
    const planned = s.plans.filter((p) => {
      const d = new Date(`${p.date}T12:00:00`);
      return d >= start && d < end && p.status !== "cancelled";
    }).length;

    points.push({
      key: toDateKey(start),
      label: `${start.getDate()} ${start.toLocaleDateString("tr-TR", { month: "short" })}`,
      visits: inRange.length,
      planned,
      score: inRange.length
        ? Number((inRange.reduce((sum, v) => sum + v.score, 0) / inRange.length).toFixed(1))
        : 0,
    });
  }
  return points;
}

/** Companies with no visit and no plan in the last `days` days. */
export function staleCompanies(s: Snapshot, days = 21, today = new Date()): Company[] {
  const cutoff = addDays(today, -days).toISOString();
  const todayKey = toDateKey(today);
  const hasUpcoming = new Set(
    s.plans.filter((p) => p.status === "planned" && p.date >= todayKey).map((p) => p.companyId),
  );
  const lastTouch = new Map<string, string>();
  for (const v of s.visits) {
    const prev = lastTouch.get(v.companyId);
    if (!prev || v.visitDate > prev) lastTouch.set(v.companyId, v.visitDate);
  }

  return s.companies
    .filter((c) => !["customer", "lost"].includes(c.status))
    .filter((c) => !hasUpcoming.has(c.id))
    .filter((c) => (lastTouch.get(c.id) ?? c.createdAt) < cutoff)
    .sort((a, b) =>
      (lastTouch.get(a.id) ?? a.createdAt).localeCompare(lastTouch.get(b.id) ?? b.createdAt),
    );
}

export function sectorBreakdown(s: Snapshot) {
  const map = new Map<string, { sector: string; total: number; customers: number }>();
  for (const c of s.companies) {
    const row = map.get(c.sector) ?? { sector: c.sector, total: 0, customers: 0 };
    row.total += 1;
    if (c.status === "customer") row.customers += 1;
    map.set(c.sector, row);
  }
  return [...map.values()].sort((a, b) => b.total - a.total);
}
