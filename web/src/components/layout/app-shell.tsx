"use client";

import * as React from "react";
import { Toaster } from "sonner";
import { useTheme } from "next-themes";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { CommandPalette } from "@/components/layout/command-palette";
import { CompanyDialog } from "@/components/dialogs/company-dialog";
import { CompanyDetail } from "@/components/dialogs/company-detail";
import { VisitDialog } from "@/components/dialogs/visit-dialog";
import { PlanDialog } from "@/components/dialogs/plan-dialog";
import { TaskDialog } from "@/components/dialogs/task-dialog";
import { NoteDialog } from "@/components/dialogs/note-dialog";
import { TooltipProvider, Skeleton } from "@/components/ui/misc";
import { TodayProvider } from "@/lib/today";
import { useCrm } from "@/lib/store";

function LoadingShell() {
  return (
    <div className="grid gap-4 p-4 sm:p-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-[86px]" />
        ))}
      </div>
      <Skeleton className="h-64" />
      <Skeleton className="h-40" />
    </div>
  );
}

function ThemedToaster() {
  const { resolvedTheme } = useTheme();
  return (
    <Toaster
      position="bottom-right"
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      toastOptions={{
        style: {
          background: "var(--bg-elevated)",
          border: "1px solid var(--border)",
          color: "var(--fg)",
          fontSize: "13px",
          borderRadius: "10px",
        },
      }}
    />
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const hydrate = useCrm((s) => s.hydrate);
  const hydrated = useCrm((s) => s.hydrated);
  const error = useCrm((s) => s.error);

  React.useEffect(() => {
    void hydrate();
  }, [hydrate]);

  React.useEffect(() => {
    if (error) console.warn("[kiramicrm]", error);
  }, [error]);

  return (
    <TooltipProvider delayDuration={300} skipDelayDuration={200}>
      <div className="flex h-dvh overflow-hidden">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />
          <main className="flex min-h-0 flex-1 flex-col">
            {hydrated ? <TodayProvider>{children}</TodayProvider> : <LoadingShell />}
          </main>
        </div>
      </div>

      <TodayProvider>
        <CommandPalette />
        <CompanyDialog />
        <CompanyDetail />
        <VisitDialog />
        <PlanDialog />
        <TaskDialog />
        <NoteDialog />
      </TodayProvider>
      <ThemedToaster />
    </TooltipProvider>
  );
}
