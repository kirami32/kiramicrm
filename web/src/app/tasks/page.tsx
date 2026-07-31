"use client";

import * as React from "react";
import { CheckSquare, Plus, Search } from "lucide-react";
import { Page, PageBody, PageToolbar, SectionTitle } from "@/components/shared/page";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/misc";
import { TaskRow } from "@/components/shared/task-row";
import { PRIORITY_META } from "@/lib/constants";
import { PRIORITIES, type Priority, type TaskItem } from "@/lib/types";
import { useCrm } from "@/lib/store";
import { useUi } from "@/lib/ui-store";
import { useToday } from "@/lib/today";
import { addDays, matches, toDateKey } from "@/lib/utils";

type Bucket = {
  key: string;
  title: string;
  tone: "danger" | "warning" | "accent" | "neutral";
  tasks: TaskItem[];
};

export default function TasksPage() {
  const tasks = useCrm((s) => s.tasks);
  const companies = useCrm((s) => s.companies);
  const ui = useUi();

  const [query, setQuery] = React.useState("");
  const [priority, setPriority] = React.useState<Priority | "">("");
  const [showDone, setShowDone] = React.useState(false);

  const today = useToday();
  const todayKey = toDateKey(today);
  const weekEnd = toDateKey(addDays(today, 7));

  const filtered = React.useMemo(
    () =>
      tasks.filter((t) => {
        if (priority && t.priority !== priority) return false;
        if (!showDone && t.done) return false;
        if (query) {
          const company = companies.find((c) => c.id === t.companyId);
          if (!matches(`${t.title} ${company?.name ?? ""}`, query)) return false;
        }
        return true;
      }),
    [tasks, companies, query, priority, showDone],
  );

  const open = filtered.filter((t) => !t.done);
  const buckets: Bucket[] = [
    {
      key: "overdue",
      title: "Gecikenler",
      tone: "danger",
      tasks: open.filter((t) => t.dueDate && t.dueDate < todayKey),
    },
    {
      key: "today",
      title: "Bugün",
      tone: "warning",
      tasks: open.filter((t) => t.dueDate === todayKey),
    },
    {
      key: "week",
      title: "Bu hafta",
      tone: "accent",
      tasks: open.filter((t) => t.dueDate && t.dueDate > todayKey && t.dueDate <= weekEnd),
    },
    {
      key: "later",
      title: "Sonrası",
      tone: "neutral",
      tasks: open.filter((t) => !t.dueDate || t.dueDate > weekEnd),
    },
  ];

  const doneTasks = filtered
    .filter((t) => t.done)
    .sort((a, b) => (b.completedAt ?? "").localeCompare(a.completedAt ?? ""));

  const badgeVariant = { danger: "danger", warning: "warning", accent: "accent", neutral: "neutral" } as const;

  return (
    <Page>
      <PageToolbar>
        <div className="relative min-w-44 flex-1 sm:max-w-64">
          <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-fg-subtle" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Görev ara…"
            className="pl-8"
          />
        </div>

        <NativeSelect
          value={priority}
          onChange={(e) => setPriority(e.target.value as Priority | "")}
          className="w-36"
          aria-label="Öncelik"
        >
          <option value="">Tüm öncelikler</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {PRIORITY_META[p].label}
            </option>
          ))}
        </NativeSelect>

        <Button
          size="sm"
          variant={showDone ? "primary" : "secondary"}
          onClick={() => setShowDone((v) => !v)}
        >
          Tamamlananlar
        </Button>

        <Button size="sm" variant="primary" className="ml-auto" onClick={() => ui.openTask({})}>
          <Plus />
          <span className="hidden sm:inline">Görev ekle</span>
        </Button>
      </PageToolbar>

      <PageBody className="flex flex-col gap-6">
        {open.length === 0 && doneTasks.length === 0 ? (
          <EmptyState
            icon={CheckSquare}
            title="Görev yok"
            description="Ziyaret raporundaki “sonraki adım” otomatik olarak burada bir göreve dönüşür."
            action={
              <Button size="sm" variant="primary" onClick={() => ui.openTask({})}>
                <Plus /> Görev ekle
              </Button>
            }
          />
        ) : (
          <>
            {buckets
              .filter((b) => b.tasks.length > 0)
              .map((bucket) => (
                <section key={bucket.key}>
                  <SectionTitle
                    action={<Badge variant={badgeVariant[bucket.tone]}>{bucket.tasks.length}</Badge>}
                  >
                    {bucket.title}
                  </SectionTitle>
                  <div className="overflow-hidden rounded-card border border-border">
                    {bucket.tasks.map((t) => (
                      <TaskRow key={t.id} task={t} />
                    ))}
                  </div>
                </section>
              ))}

            {showDone && doneTasks.length > 0 && (
              <section>
                <SectionTitle action={<Badge>{doneTasks.length}</Badge>}>Tamamlananlar</SectionTitle>
                <div className="overflow-hidden rounded-card border border-border opacity-70">
                  {doneTasks.map((t) => (
                    <TaskRow key={t.id} task={t} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </PageBody>
    </Page>
  );
}
