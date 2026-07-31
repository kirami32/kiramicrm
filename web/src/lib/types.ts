/* ------------------------------------------------------------------
   KİRAMİ CRM — domain model
   Deliberately small: this is a sales CRM for one person, not an ERP.
   ------------------------------------------------------------------ */

export const COMPANY_STATUSES = [
  "lead",
  "contacted",
  "interested",
  "proposal",
  "customer",
  "lost",
] as const;
export type CompanyStatus = (typeof COMPANY_STATUSES)[number];

export const VISIT_PURPOSES = [
  "first",
  "discovery",
  "demo",
  "proposal",
  "negotiation",
  "followup",
  "support",
] as const;
export type VisitPurpose = (typeof VISIT_PURPOSES)[number];

export const PRIORITIES = ["low", "medium", "high", "urgent"] as const;
export type Priority = (typeof PRIORITIES)[number];

export interface Company {
  id: string;
  name: string;
  sector: string;
  employees: number | null;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  mapsUrl: string;
  website: string;
  currentProvider: string;
  status: CompanyStatus;
  nextVisitAt: string | null;
  notes: string;
  tags: string[];
  /** Expected monthly recurring revenue, ₺ */
  dealValue: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface VisitReport {
  id: string;
  companyId: string;
  visitDate: string;
  durationMinutes: number;
  metPerson: string;
  purpose: VisitPurpose;
  summary: string;
  problems: string;
  opportunities: string;
  nextAction: string;
  nextVisitDate: string | null;
  /** 1–10, how well the visit went */
  score: number;
  /** 0–100, gut-feel chance of closing */
  probability: number;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type PlanStatus = "planned" | "done" | "cancelled";

/** A slot on the calendar / in the day plan. Becomes a VisitReport once done. */
export interface PlannedVisit {
  id: string;
  companyId: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm */
  startTime: string;
  durationMinutes: number;
  purpose: VisitPurpose;
  note: string;
  status: PlanStatus;
  /** ordering within the day, for the planner */
  order: number;
  visitReportId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TaskItem {
  id: string;
  title: string;
  companyId: string | null;
  dueDate: string | null;
  priority: Priority;
  done: boolean;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  companyId: string | null;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export const ACTIVITY_TYPES = [
  "company_created",
  "status_changed",
  "visit_planned",
  "visit_completed",
  "visit_cancelled",
  "note_added",
  "task_created",
  "task_completed",
  "call",
  "email",
] as const;
export type ActivityType = (typeof ACTIVITY_TYPES)[number];

export interface Activity {
  id: string;
  companyId: string | null;
  type: ActivityType;
  title: string;
  description: string;
  at: string;
  /** id of the entity that produced this activity, for deep links */
  refId: string | null;
}

export interface Snapshot {
  companies: Company[];
  visits: VisitReport[];
  plans: PlannedVisit[];
  tasks: TaskItem[];
  notes: Note[];
  activities: Activity[];
}

export const EMPTY_SNAPSHOT: Snapshot = {
  companies: [],
  visits: [],
  plans: [],
  tasks: [],
  notes: [],
  activities: [],
};

export type EntityKind = keyof Snapshot;

export type EntityOf<K extends EntityKind> = Snapshot[K][number];
