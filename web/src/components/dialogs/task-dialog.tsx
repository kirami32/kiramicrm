"use client";

import * as React from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Field, Input, NativeSelect } from "@/components/ui/field";
import { CompanyPicker } from "@/components/shared/company-picker";
import { PRIORITY_META } from "@/lib/constants";
import { PRIORITIES, type Priority, type TaskItem } from "@/lib/types";
import { useCrm } from "@/lib/store";
import { useUi } from "@/lib/ui-store";

function TaskForm({
  task,
  initialCompanyId,
  onDone,
}: {
  task: TaskItem | null;
  initialCompanyId: string | null;
  onDone: () => void;
}) {
  const saveTask = useCrm((s) => s.saveTask);
  const deleteTask = useCrm((s) => s.deleteTask);

  const [title, setTitle] = React.useState(task?.title ?? "");
  const [companyId, setCompanyId] = React.useState<string | null>(
    task?.companyId ?? initialCompanyId,
  );
  const [dueDate, setDueDate] = React.useState(task?.dueDate ?? "");
  const [priority, setPriority] = React.useState<Priority>(task?.priority ?? "medium");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await saveTask({
      id: task?.id,
      title: title.trim(),
      companyId,
      dueDate: dueDate || null,
      priority,
    });
    toast.success(task ? "Görev güncellendi" : "Görev eklendi");
    onDone();
  };

  const remove = async () => {
    if (!task) return;
    await deleteTask(task.id);
    toast.success("Görev silindi");
    onDone();
  };

  return (
    <form onSubmit={submit}>
      <DialogHeader>
        <DialogTitle>{task ? "Görevi düzenle" : "Yeni görev"}</DialogTitle>
      </DialogHeader>

      <DialogBody className="grid gap-4">
        <Field label="Ne yapılacak?">
          <Input
            autoFocus
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Teklifi hazırla ve gönder"
          />
        </Field>
        <Field label="Firma">
          <CompanyPicker
            value={companyId}
            onChange={setCompanyId}
            allowEmpty
            placeholder="Firma bağlama (opsiyonel)"
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Son tarih">
            <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </Field>
          <Field label="Öncelik">
            <NativeSelect
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {PRIORITY_META[p].label}
                </option>
              ))}
            </NativeSelect>
          </Field>
        </div>
      </DialogBody>

      <DialogFooter>
        {task && (
          <Button type="button" variant="ghost" onClick={remove} className="mr-auto text-danger">
            <Trash2 /> Sil
          </Button>
        )}
        <Button type="button" variant="ghost" onClick={onDone}>
          Vazgeç
        </Button>
        <Button type="submit" variant="primary">
          Kaydet
        </Button>
      </DialogFooter>
    </form>
  );
}

export function TaskDialog() {
  const dialog = useUi((s) => s.taskDialog);
  const closeAll = useUi((s) => s.closeAll);
  const task = useCrm((s) => s.tasks.find((t) => t.id === dialog.taskId) ?? null);

  return (
    <Dialog open={dialog.open} onOpenChange={(v) => !v && closeAll()}>
      <DialogContent size="sm">
        <TaskForm
          key={dialog.taskId ?? `new:${dialog.companyId ?? ""}`}
          task={task}
          initialCompanyId={dialog.companyId ?? null}
          onDone={closeAll}
        />
      </DialogContent>
    </Dialog>
  );
}
