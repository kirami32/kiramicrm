"use client";

import { create } from "zustand";
import { toDateKey } from "@/lib/utils";

/**
 * Global overlay state. Dialogs are opened from the sidebar, the command
 * palette, empty states and row menus — routing them through one store keeps
 * every trigger a one-liner.
 */
interface UiState {
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;

  companyDialog: { open: boolean; companyId: string | null };
  openCompany: (companyId?: string | null) => void;

  visitDialog: { open: boolean; visitId: string | null; companyId: string | null; date?: string };
  openVisit: (opts?: { visitId?: string | null; companyId?: string | null; date?: string }) => void;

  planDialog: { open: boolean; planId: string | null; companyId: string | null; date: string };
  openPlan: (opts?: { planId?: string | null; companyId?: string | null; date?: string }) => void;

  taskDialog: { open: boolean; taskId: string | null; companyId: string | null };
  openTask: (opts?: { taskId?: string | null; companyId?: string | null }) => void;

  noteDialog: { open: boolean; noteId: string | null; companyId: string | null };
  openNote: (opts?: { noteId?: string | null; companyId?: string | null }) => void;

  /** Company detail drawer — opened from lists, kanban cards, timeline rows. */
  detailCompanyId: string | null;
  openDetail: (companyId: string | null) => void;

  closeAll: () => void;
}

const closed = {
  companyDialog: { open: false, companyId: null },
  visitDialog: { open: false, visitId: null, companyId: null },
  planDialog: { open: false, planId: null, companyId: null, date: "" },
  taskDialog: { open: false, taskId: null, companyId: null },
  noteDialog: { open: false, noteId: null, companyId: null },
} as const;

export const useUi = create<UiState>((set) => ({
  commandOpen: false,
  setCommandOpen: (commandOpen) => set({ commandOpen }),

  companyDialog: { ...closed.companyDialog },
  openCompany: (companyId = null) => set({ companyDialog: { open: true, companyId } }),

  visitDialog: { ...closed.visitDialog },
  openVisit: (opts = {}) =>
    set({
      visitDialog: {
        open: true,
        visitId: opts.visitId ?? null,
        companyId: opts.companyId ?? null,
        date: opts.date,
      },
    }),

  planDialog: { ...closed.planDialog },
  openPlan: (opts = {}) =>
    set({
      planDialog: {
        open: true,
        planId: opts.planId ?? null,
        companyId: opts.companyId ?? null,
        date: opts.date ?? toDateKey(new Date()),
      },
    }),

  taskDialog: { ...closed.taskDialog },
  openTask: (opts = {}) =>
    set({
      taskDialog: { open: true, taskId: opts.taskId ?? null, companyId: opts.companyId ?? null },
    }),

  noteDialog: { ...closed.noteDialog },
  openNote: (opts = {}) =>
    set({
      noteDialog: { open: true, noteId: opts.noteId ?? null, companyId: opts.companyId ?? null },
    }),

  detailCompanyId: null,
  openDetail: (detailCompanyId) => set({ detailCompanyId }),

  closeAll: () => set({ ...closed, detailCompanyId: null, commandOpen: false }),
}));
