"use client";

import { create } from "zustand";
import { getAdapter } from "@/lib/data";
import { STATUS_META } from "@/lib/constants";
import {
  EMPTY_SNAPSHOT,
  type Activity,
  type ActivityType,
  type Company,
  type CompanyStatus,
  type EntityKind,
  type EntityOf,
  type Note,
  type PlannedVisit,
  type Snapshot,
  type TaskItem,
  type VisitReport,
} from "@/lib/types";
import { nowIso, toDateKey, uid } from "@/lib/utils";

type NewCompany = Partial<Company> & Pick<Company, "name">;
type NewVisit = Partial<VisitReport> & Pick<VisitReport, "companyId">;
type NewPlan = Partial<PlannedVisit> & Pick<PlannedVisit, "companyId" | "date">;
type NewTask = Partial<TaskItem> & Pick<TaskItem, "title">;
type NewNote = Partial<Note>;

interface CrmState extends Snapshot {
  hydrated: boolean;
  error: string | null;
  backend: "local" | "rest";

  hydrate: () => Promise<void>;
  resetDemo: () => Promise<void>;

  saveCompany: (input: NewCompany) => Promise<Company>;
  setCompanyStatus: (id: string, status: CompanyStatus) => Promise<void>;
  deleteCompany: (id: string) => Promise<void>;

  saveVisit: (input: NewVisit) => Promise<VisitReport>;
  deleteVisit: (id: string) => Promise<void>;

  savePlan: (input: NewPlan) => Promise<PlannedVisit>;
  movePlan: (id: string, date: string, startTime?: string) => Promise<void>;
  reorderPlans: (date: string, orderedIds: string[]) => Promise<void>;
  setPlanStatus: (id: string, status: PlannedVisit["status"]) => Promise<void>;
  deletePlan: (id: string) => Promise<void>;

  saveTask: (input: NewTask) => Promise<TaskItem>;
  toggleTask: (id: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;

  saveNote: (input: NewNote) => Promise<Note>;
  deleteNote: (id: string) => Promise<void>;

  logActivity: (input: Omit<Activity, "id" | "at"> & { at?: string }) => Promise<void>;
}

const adapter = () => getAdapter();

/**
 * Every entity is keyed by `id`, which is all these write helpers need. Working
 * against that shape keeps them generic without TypeScript collapsing the
 * six-way entity union into `never`.
 */
type Keyed = { id: string };

export const useCrm = create<CrmState>((set, get) => {
  /** Write one entity through to storage and into local state. */
  async function persist<K extends EntityKind>(kind: K, entity: EntityOf<K>) {
    set((s) => {
      const list = s[kind] as Keyed[];
      const idx = list.findIndex((e) => e.id === entity.id);
      const next = idx >= 0 ? list.with(idx, entity) : [...list, entity];
      return { [kind]: next } as unknown as Partial<CrmState>;
    });
    try {
      await adapter().put(kind, entity);
    } catch (e) {
      set({ error: e instanceof Error ? e.message : "Kaydedilemedi" });
    }
  }

  async function persistMany<K extends EntityKind>(kind: K, entities: EntityOf<K>[]) {
    const byId = new Map<string, Keyed>(entities.map((e) => [e.id, e]));
    set((s) => {
      const list = s[kind] as Keyed[];
      return { [kind]: list.map((e) => byId.get(e.id) ?? e) } as unknown as Partial<CrmState>;
    });
    try {
      await adapter().putMany(kind, entities);
    } catch (e) {
      set({ error: e instanceof Error ? e.message : "Kaydedilemedi" });
    }
  }

  async function drop(kind: EntityKind, id: string) {
    set((s) => {
      const list = s[kind] as Keyed[];
      return { [kind]: list.filter((e) => e.id !== id) } as unknown as Partial<CrmState>;
    });
    try {
      await adapter().remove(kind, id);
    } catch (e) {
      set({ error: e instanceof Error ? e.message : "Silinemedi" });
    }
  }

  async function log(
    type: ActivityType,
    companyId: string | null,
    title: string,
    description = "",
    refId: string | null = null,
  ) {
    const activity: Activity = {
      id: uid("act_"),
      companyId,
      type,
      title,
      description,
      at: nowIso(),
      refId,
    };
    await persist("activities", activity);
  }

  const companyName = (id: string | null) =>
    get().companies.find((c) => c.id === id)?.name ?? "Bilinmeyen firma";

  return {
    ...EMPTY_SNAPSHOT,
    hydrated: false,
    error: null,
    backend: "local",

    async hydrate() {
      if (get().hydrated) return;
      try {
        const snapshot = await adapter().fetchAll();
        set({ ...snapshot, hydrated: true, error: null, backend: adapter().kind });
      } catch (e) {
        set({
          ...EMPTY_SNAPSHOT,
          hydrated: true,
          backend: adapter().kind,
          error: e instanceof Error ? e.message : "Veriler yüklenemedi",
        });
      }
    },

    async resetDemo() {
      const snapshot = await adapter().reset();
      set({ ...snapshot, error: null });
    },

    /* ---------------- companies ---------------- */

    async saveCompany(input) {
      const existing = input.id ? get().companies.find((c) => c.id === input.id) : undefined;
      const company: Company = {
        id: existing?.id ?? uid("cmp_"),
        name: input.name,
        sector: input.sector ?? existing?.sector ?? "Diğer",
        employees: input.employees ?? existing?.employees ?? null,
        contactPerson: input.contactPerson ?? existing?.contactPerson ?? "",
        phone: input.phone ?? existing?.phone ?? "",
        email: input.email ?? existing?.email ?? "",
        address: input.address ?? existing?.address ?? "",
        mapsUrl: input.mapsUrl ?? existing?.mapsUrl ?? "",
        website: input.website ?? existing?.website ?? "",
        currentProvider: input.currentProvider ?? existing?.currentProvider ?? "",
        status: input.status ?? existing?.status ?? "lead",
        nextVisitAt: input.nextVisitAt ?? existing?.nextVisitAt ?? null,
        notes: input.notes ?? existing?.notes ?? "",
        tags: input.tags ?? existing?.tags ?? [],
        dealValue: input.dealValue ?? existing?.dealValue ?? null,
        createdAt: existing?.createdAt ?? nowIso(),
        updatedAt: nowIso(),
      };

      await persist("companies", company);

      if (!existing) {
        await log("company_created", company.id, `${company.name} listeye eklendi`, company.sector);
      } else if (existing.status !== company.status) {
        await log(
          "status_changed",
          company.id,
          `${STATUS_META[existing.status].label} → ${STATUS_META[company.status].label}`,
          company.name,
        );
      }
      return company;
    },

    async setCompanyStatus(id, status) {
      const company = get().companies.find((c) => c.id === id);
      if (!company || company.status === status) return;
      await persist("companies", { ...company, status, updatedAt: nowIso() });
      await log(
        "status_changed",
        id,
        `${STATUS_META[company.status].label} → ${STATUS_META[status].label}`,
        company.name,
      );
    },

    async deleteCompany(id) {
      const { visits, plans, tasks, notes, activities } = get();
      await drop("companies", id);
      // Cascade — an orphaned visit report is worse than no visit report.
      await Promise.all([
        ...visits.filter((v) => v.companyId === id).map((v) => drop("visits", v.id)),
        ...plans.filter((p) => p.companyId === id).map((p) => drop("plans", p.id)),
        ...tasks.filter((t) => t.companyId === id).map((t) => drop("tasks", t.id)),
        ...notes.filter((n) => n.companyId === id).map((n) => drop("notes", n.id)),
        ...activities.filter((a) => a.companyId === id).map((a) => drop("activities", a.id)),
      ]);
    },

    /* ---------------- visit reports ---------------- */

    async saveVisit(input) {
      const existing = input.id ? get().visits.find((v) => v.id === input.id) : undefined;
      const visit: VisitReport = {
        id: existing?.id ?? uid("vst_"),
        companyId: input.companyId,
        visitDate: input.visitDate ?? existing?.visitDate ?? nowIso(),
        durationMinutes: input.durationMinutes ?? existing?.durationMinutes ?? 45,
        metPerson: input.metPerson ?? existing?.metPerson ?? "",
        purpose: input.purpose ?? existing?.purpose ?? "followup",
        summary: input.summary ?? existing?.summary ?? "",
        problems: input.problems ?? existing?.problems ?? "",
        opportunities: input.opportunities ?? existing?.opportunities ?? "",
        nextAction: input.nextAction ?? existing?.nextAction ?? "",
        nextVisitDate: input.nextVisitDate ?? existing?.nextVisitDate ?? null,
        score: input.score ?? existing?.score ?? 7,
        probability: input.probability ?? existing?.probability ?? 50,
        notes: input.notes ?? existing?.notes ?? "",
        createdAt: existing?.createdAt ?? nowIso(),
        updatedAt: nowIso(),
      };

      await persist("visits", visit);

      const company = get().companies.find((c) => c.id === visit.companyId);
      if (company) {
        const patch: Company = { ...company, updatedAt: nowIso() };
        // A visit report is the only place "next visit" is authoritatively set.
        if (visit.nextVisitDate) patch.nextVisitAt = visit.nextVisitDate;
        if (company.status === "lead") patch.status = "contacted";
        await persist("companies", patch);

        if (patch.status !== company.status) {
          await log(
            "status_changed",
            company.id,
            `${STATUS_META[company.status].label} → ${STATUS_META[patch.status].label}`,
            "Ziyaret raporu sonrası otomatik",
          );
        }
      }

      if (!existing) {
        await log(
          "visit_completed",
          visit.companyId,
          `Ziyaret raporu — ${visit.metPerson || companyName(visit.companyId)}`,
          `Puan ${visit.score}/10 · Kapanma ihtimali %${visit.probability}`,
          visit.id,
        );
      }

      // If this visit came from a planned slot, close the loop.
      const plan = get().plans.find(
        (p) =>
          p.companyId === visit.companyId &&
          p.status === "planned" &&
          p.date === toDateKey(visit.visitDate),
      );
      if (plan) {
        await persist("plans", {
          ...plan,
          status: "done",
          visitReportId: visit.id,
          updatedAt: nowIso(),
        });
      }

      // A next action without a task is a next action that never happens.
      if (!existing && visit.nextAction.trim()) {
        const task: TaskItem = {
          id: uid("tsk_"),
          title: visit.nextAction.trim(),
          companyId: visit.companyId,
          dueDate: visit.nextVisitDate ?? null,
          priority: visit.probability >= 60 ? "high" : "medium",
          done: false,
          createdAt: nowIso(),
          updatedAt: nowIso(),
          completedAt: null,
        };
        await persist("tasks", task);
      }

      // And a next visit date without a calendar slot is a wish.
      if (!existing && visit.nextVisitDate) {
        await get().savePlan({
          companyId: visit.companyId,
          date: visit.nextVisitDate,
          purpose: "followup",
          note: visit.nextAction.slice(0, 120),
        });
      }

      return visit;
    },

    async deleteVisit(id) {
      await drop("visits", id);
    },

    /* ---------------- planned visits ---------------- */

    async savePlan(input) {
      const existing = input.id ? get().plans.find((p) => p.id === input.id) : undefined;
      const sameDay = get().plans.filter((p) => p.date === input.date && p.id !== existing?.id);

      const plan: PlannedVisit = {
        id: existing?.id ?? uid("pln_"),
        companyId: input.companyId,
        date: input.date,
        startTime: input.startTime ?? existing?.startTime ?? "09:00",
        durationMinutes: input.durationMinutes ?? existing?.durationMinutes ?? 45,
        purpose: input.purpose ?? existing?.purpose ?? "followup",
        note: input.note ?? existing?.note ?? "",
        status: input.status ?? existing?.status ?? "planned",
        order: input.order ?? existing?.order ?? sameDay.length,
        visitReportId: input.visitReportId ?? existing?.visitReportId ?? null,
        createdAt: existing?.createdAt ?? nowIso(),
        updatedAt: nowIso(),
      };

      await persist("plans", plan);

      const company = get().companies.find((c) => c.id === plan.companyId);
      if (company && plan.status === "planned") {
        const today = toDateKey(new Date());
        if (plan.date >= today && (!company.nextVisitAt || plan.date < company.nextVisitAt)) {
          await persist("companies", { ...company, nextVisitAt: plan.date, updatedAt: nowIso() });
        }
      }

      if (!existing) {
        await log(
          "visit_planned",
          plan.companyId,
          `Ziyaret planlandı — ${companyName(plan.companyId)}`,
          `${plan.date} ${plan.startTime}`,
          plan.id,
        );
      }
      return plan;
    },

    async movePlan(id, date, startTime) {
      const plan = get().plans.find((p) => p.id === id);
      if (!plan) return;
      const target = get().plans.filter((p) => p.date === date && p.id !== id);
      await persist("plans", {
        ...plan,
        date,
        startTime: startTime ?? plan.startTime,
        order: target.length,
        updatedAt: nowIso(),
      });
    },

    async reorderPlans(date, orderedIds) {
      const byId = new Map(get().plans.map((p) => [p.id, p]));
      const updated = orderedIds
        .map((id, index) => {
          const plan = byId.get(id);
          return plan ? { ...plan, date, order: index, updatedAt: nowIso() } : null;
        })
        .filter((p): p is PlannedVisit => p !== null);
      await persistMany("plans", updated);
    },

    async setPlanStatus(id, status) {
      const plan = get().plans.find((p) => p.id === id);
      if (!plan) return;
      await persist("plans", { ...plan, status, updatedAt: nowIso() });
      if (status === "cancelled") {
        await log("visit_cancelled", plan.companyId, `Ziyaret iptal — ${companyName(plan.companyId)}`, plan.date, plan.id);
      }
    },

    async deletePlan(id) {
      await drop("plans", id);
    },

    /* ---------------- tasks ---------------- */

    async saveTask(input) {
      const existing = input.id ? get().tasks.find((t) => t.id === input.id) : undefined;
      const task: TaskItem = {
        id: existing?.id ?? uid("tsk_"),
        title: input.title,
        companyId: input.companyId ?? existing?.companyId ?? null,
        dueDate: input.dueDate ?? existing?.dueDate ?? null,
        priority: input.priority ?? existing?.priority ?? "medium",
        done: input.done ?? existing?.done ?? false,
        createdAt: existing?.createdAt ?? nowIso(),
        updatedAt: nowIso(),
        completedAt: input.done ? (existing?.completedAt ?? nowIso()) : null,
      };
      await persist("tasks", task);
      if (!existing) await log("task_created", task.companyId, task.title, "", task.id);
      return task;
    },

    async toggleTask(id) {
      const task = get().tasks.find((t) => t.id === id);
      if (!task) return;
      const done = !task.done;
      await persist("tasks", {
        ...task,
        done,
        completedAt: done ? nowIso() : null,
        updatedAt: nowIso(),
      });
      if (done) await log("task_completed", task.companyId, task.title, "", task.id);
    },

    async deleteTask(id) {
      await drop("tasks", id);
    },

    /* ---------------- notes ---------------- */

    async saveNote(input) {
      const existing = input.id ? get().notes.find((n) => n.id === input.id) : undefined;
      const note: Note = {
        id: existing?.id ?? uid("nte_"),
        title: input.title ?? existing?.title ?? "Başlıksız not",
        content: input.content ?? existing?.content ?? "",
        companyId: input.companyId ?? existing?.companyId ?? null,
        pinned: input.pinned ?? existing?.pinned ?? false,
        createdAt: existing?.createdAt ?? nowIso(),
        updatedAt: nowIso(),
      };
      await persist("notes", note);
      if (!existing) await log("note_added", note.companyId, "Not eklendi", note.title, note.id);
      return note;
    },

    async deleteNote(id) {
      await drop("notes", id);
    },

    async logActivity(input) {
      await persist("activities", { id: uid("act_"), at: input.at ?? nowIso(), ...input });
    },
  };
});
