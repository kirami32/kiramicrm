"use client";

import * as React from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Field, Input, NativeSelect, Textarea } from "@/components/ui/field";
import { CompanyPicker } from "@/components/shared/company-picker";
import { PURPOSE_META } from "@/lib/constants";
import { VISIT_PURPOSES, type PlannedVisit, type VisitPurpose } from "@/lib/types";
import { useCrm } from "@/lib/store";
import { useUi } from "@/lib/ui-store";
import { useTodayKey } from "@/lib/today";

function PlanForm({
  plan,
  initialCompanyId,
  initialDate,
  onDone,
}: {
  plan: PlannedVisit | null;
  initialCompanyId: string | null;
  initialDate: string;
  onDone: () => void;
}) {
  const savePlan = useCrm((s) => s.savePlan);
  const deletePlan = useCrm((s) => s.deletePlan);

  const [companyId, setCompanyId] = React.useState<string | null>(
    plan?.companyId ?? initialCompanyId,
  );
  const [date, setDate] = React.useState(plan?.date ?? initialDate);
  const [startTime, setStartTime] = React.useState(plan?.startTime ?? "09:00");
  const [durationMinutes, setDuration] = React.useState(plan?.durationMinutes ?? 45);
  const [purpose, setPurpose] = React.useState<VisitPurpose>(plan?.purpose ?? "followup");
  const [note, setNote] = React.useState(plan?.note ?? "");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyId) {
      toast.error("Önce firmayı seç");
      return;
    }
    await savePlan({ id: plan?.id, companyId, date, startTime, durationMinutes, purpose, note });
    toast.success(plan ? "Ziyaret güncellendi" : "Ziyaret planlandı");
    onDone();
  };

  const remove = async () => {
    if (!plan) return;
    await deletePlan(plan.id);
    toast.success("Planlanan ziyaret silindi");
    onDone();
  };

  return (
    <form onSubmit={submit}>
      <DialogHeader>
        <DialogTitle>{plan ? "Planlanan ziyaret" : "Ziyaret planla"}</DialogTitle>
        <DialogDescription>Takvimden sürükleyerek de taşıyabilirsin.</DialogDescription>
      </DialogHeader>

      <DialogBody className="grid gap-4">
        <Field label="Firma">
          <CompanyPicker value={companyId} onChange={setCompanyId} />
        </Field>

        <div className="grid grid-cols-3 gap-3">
          <Field label="Tarih">
            <Input type="date" value={date} required onChange={(e) => setDate(e.target.value)} />
          </Field>
          <Field label="Saat">
            <Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
          </Field>
          <Field label="Süre">
            <NativeSelect
              value={durationMinutes}
              onChange={(e) => setDuration(Number(e.target.value))}
            >
              {[15, 30, 45, 60, 90, 120].map((d) => (
                <option key={d} value={d}>
                  {d} dk
                </option>
              ))}
            </NativeSelect>
          </Field>
        </div>

        <Field label="Amaç">
          <NativeSelect
            value={purpose}
            onChange={(e) => setPurpose(e.target.value as VisitPurpose)}
          >
            {VISIT_PURPOSES.map((p) => (
              <option key={p} value={p}>
                {PURPOSE_META[p].label}
              </option>
            ))}
          </NativeSelect>
        </Field>

        <Field label="Hatırlatma notu">
          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Otopark arka sokakta · Teklifi yanına al · Öğle arası kapalı"
            className="min-h-16"
          />
        </Field>
      </DialogBody>

      <DialogFooter>
        {plan && (
          <Button type="button" variant="ghost" onClick={remove} className="mr-auto text-danger">
            <Trash2 /> Sil
          </Button>
        )}
        <Button type="button" variant="ghost" onClick={onDone}>
          Vazgeç
        </Button>
        <Button type="submit" variant="primary">
          {plan ? "Kaydet" : "Planla"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function PlanDialog() {
  const dialog = useUi((s) => s.planDialog);
  const closeAll = useUi((s) => s.closeAll);
  const plan = useCrm((s) => s.plans.find((p) => p.id === dialog.planId) ?? null);
  const todayKey = useTodayKey();

  return (
    <Dialog open={dialog.open} onOpenChange={(v) => !v && closeAll()}>
      <DialogContent>
        <PlanForm
          key={dialog.planId ?? `${dialog.companyId ?? "new"}:${dialog.date}`}
          plan={plan}
          initialCompanyId={dialog.companyId ?? null}
          initialDate={dialog.date || todayKey}
          onDone={closeAll}
        />
      </DialogContent>
    </Dialog>
  );
}
