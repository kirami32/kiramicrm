"use client";

import * as React from "react";
import { CalendarClock, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import type { TaskItem } from "@/lib/types";
import { PRIORITY_META } from "@/lib/constants";
import { fmtDateShort } from "@/lib/format";
import { useCrm } from "@/lib/store";
import { useUi } from "@/lib/ui-store";
import { Checkbox } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { useTodayKey } from "@/lib/today";
import { cn } from "@/lib/utils";

export function TaskRow({
  task,
  showCompany = true,
  className,
}: {
  task: TaskItem;
  showCompany?: boolean;
  className?: string;
}) {
  const company = useCrm((s) => s.companies.find((c) => c.id === task.companyId));
  const toggleTask = useCrm((s) => s.toggleTask);
  const deleteTask = useCrm((s) => s.deleteTask);
  const ui = useUi();

  const todayKey = useTodayKey();
  const overdue = !task.done && task.dueDate && task.dueDate < todayKey;
  const dueToday = !task.done && task.dueDate === todayKey;
  const meta = PRIORITY_META[task.priority];

  return (
    <div
      className={cn(
        "group flex items-center gap-3 border-b border-border bg-bg-elevated px-3 py-2 last:border-b-0 transition-colors hover:bg-bg-hover",
        className,
      )}
    >
      <Checkbox
        checked={task.done}
        onCheckedChange={() => void toggleTask(task.id)}
        aria-label={task.title}
      />

      <button
        type="button"
        onClick={() => ui.openTask({ taskId: task.id })}
        className="min-w-0 flex-1 text-left"
      >
        <p
          className={cn(
            "truncate text-[13px]",
            task.done ? "text-fg-subtle line-through" : "text-fg",
          )}
        >
          {task.title}
        </p>
      </button>

      {showCompany && company && (
        <button
          type="button"
          onClick={() => ui.openDetail(company.id)}
          className="hidden max-w-40 shrink-0 truncate text-[12px] text-fg-muted hover:text-accent sm:block"
        >
          {company.name}
        </button>
      )}

      {task.dueDate && (
        <span
          className={cn(
            "hidden shrink-0 items-center gap-1 text-[12px] sm:inline-flex",
            overdue ? "text-danger" : dueToday ? "text-warning" : "text-fg-subtle",
          )}
        >
          <CalendarClock className="size-3" />
          {dueToday ? "Bugün" : fmtDateShort(task.dueDate)}
        </span>
      )}

      <span
        className={cn("size-2 shrink-0 rounded-full", meta.dot)}
        title={`Öncelik: ${meta.label}`}
      />

      <Menu>
        <MenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Görev işlemleri"
            className="opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
          >
            <MoreHorizontal />
          </Button>
        </MenuTrigger>
        <MenuContent align="end">
          <MenuItem onSelect={() => ui.openTask({ taskId: task.id })}>
            <Pencil /> Düzenle
          </MenuItem>
          <MenuItem danger onSelect={() => void deleteTask(task.id)}>
            <Trash2 /> Sil
          </MenuItem>
        </MenuContent>
      </Menu>
    </div>
  );
}
