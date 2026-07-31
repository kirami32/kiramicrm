"use client";

import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { toast } from "sonner";
import { AlertTriangle, Lightbulb, Trash2 } from "lucide-react";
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
import { VISIT_PURPOSES, type VisitPurpose, type VisitReport } from "@/lib/types";
import { useCrm } from "@/lib/store";
import { useUi } from "@/lib/ui-store";
import { useToday } from "@/lib/today";
import { cn, toDateKey } from "@/lib/utils";

const DURATIONS = [15, 30, 45, 60, 90, 120];

const hhmm = (d: Date) =>
  `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;

function ScorePicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const tone = value >= 8 ? "bg-success" : value >= 5 ? "bg-warning" : "bg-danger";
  return (
    <div className="flex gap-1">
      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-label={`${n} puan`}
          aria-pressed={n === value}
          className={cn(
            "h-8 flex-1 rounded-[5px] border text-[11px] font-medium transition-colors",
            n <= value
              ? `${tone} border-transparent text-white`
              : "border-border bg-bg-elevated text-fg-subtle hover:border-border-strong",
          )}
        >
          {n}
        </button>
      ))}
    </div>
  );
}

function ProbabilitySlider({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const tone = value >= 65 ? "bg-success" : value >= 35 ? "bg-warning" : "bg-fg-subtle";
  return (
    <div className="flex items-center gap-3">
      <SliderPrimitive.Root
        value={[value]}
        onValueChange={([v]) => onChange(v)}
        min={0}
        max={100}
        step={5}
        className="relative flex h-5 flex-1 touch-none items-center select-none"
      >
        <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-bg-inset">
          <SliderPrimitive.Range className={cn("absolute h-full rounded-full", tone)} />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb className="block size-4 rounded-full border-2 border-bg-elevated bg-fg shadow-[0_1px_4px_rgb(0_0_0/0.3)] transition-transform hover:scale-110" />
      </SliderPrimitive.Root>
      <span className="w-10 shrink-0 text-right text-[13px] font-semibold tabular-nums">
        %{value}
      </span>
    </div>
  );
}

function VisitForm({
  visit,
  initialCompanyId,
  initialDate,
  onDone,
}: {
  visit: VisitReport | null;
  initialCompanyId: string | null;
  initialDate: string;
  onDone: () => void;
}) {
  const companies = useCrm((s) => s.companies);
  const saveVisit = useCrm((s) => s.saveVisit);
  const deleteVisit = useCrm((s) => s.deleteVisit);
  const today = useToday();

  const visitDate = visit ? new Date(visit.visitDate) : null;

  const [companyId, setCompanyId] = React.useState<string | null>(
    visit?.companyId ?? initialCompanyId,
  );
  const [date, setDate] = React.useState(visitDate ? toDateKey(visitDate) : initialDate);
  const [time, setTime] = React.useState(visitDate ? hhmm(visitDate) : hhmm(today));
  const [duration, setDuration] = React.useState(visit?.durationMinutes ?? 45);
  const [metPerson, setMetPerson] = React.useState(
    visit?.metPerson ??
      companies.find((c) => c.id === initialCompanyId)?.contactPerson ??
      "",
  );
  const [purpose, setPurpose] = React.useState<VisitPurpose>(visit?.purpose ?? "followup");
  const [summary, setSummary] = React.useState(visit?.summary ?? "");
  const [problems, setProblems] = React.useState(visit?.problems ?? "");
  const [opportunities, setOpportunities] = React.useState(visit?.opportunities ?? "");
  const [nextAction, setNextAction] = React.useState(visit?.nextAction ?? "");
  const [nextVisitDate, setNextVisitDate] = React.useState(visit?.nextVisitDate ?? "");
  const [score, setScore] = React.useState(visit?.score ?? 7);
  const [probability, setProbability] = React.useState(visit?.probability ?? 50);
  const [notes, setNotes] = React.useState(visit?.notes ?? "");

  /** Picking a company fills in whoever we normally meet there. */
  const pickCompany = (id: string | null) => {
    setCompanyId(id);
    const contact = companies.find((c) => c.id === id)?.contactPerson;
    if (contact && !metPerson.trim()) setMetPerson(contact);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyId) {
      toast.error("Önce firmayı seç");
      return;
    }
    await saveVisit({
      id: visit?.id,
      companyId,
      visitDate: new Date(`${date}T${time || "10:00"}`).toISOString(),
      durationMinutes: duration,
      metPerson: metPerson.trim(),
      purpose,
      summary: summary.trim(),
      problems: problems.trim(),
      opportunities: opportunities.trim(),
      nextAction: nextAction.trim(),
      nextVisitDate: nextVisitDate || null,
      score,
      probability,
      notes: notes.trim(),
    });

    toast.success(visit ? "Rapor güncellendi" : "Ziyaret raporu kaydedildi", {
      description: [
        companies.find((c) => c.id === companyId)?.name,
        !visit && nextAction.trim() && "Sonraki adım göreve dönüştürüldü",
        !visit && nextVisitDate && "Sonraki ziyaret takvime eklendi",
      ]
        .filter(Boolean)
        .join(" · "),
    });
    onDone();
  };

  const remove = async () => {
    if (!visit) return;
    await deleteVisit(visit.id);
    toast.success("Rapor silindi");
    onDone();
  };

  return (
    <form onSubmit={submit} className="flex min-h-0 flex-col">
      <DialogHeader>
        <DialogTitle>{visit ? "Ziyaret raporu" : "Ziyaret raporu yaz"}</DialogTitle>
        <DialogDescription>
          Ziyaretten çıkar çıkmaz doldur. Sonraki adım ve sonraki ziyaret tarihi otomatik olarak
          görev ve takvim kaydına dönüşür.
        </DialogDescription>
      </DialogHeader>

      <DialogBody className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        {/* ---------------- narrative ---------------- */}
        <div className="flex flex-col gap-4">
          <Field label="Firma">
            <CompanyPicker value={companyId} onChange={pickCompany} />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Görüşülen kişi">
              <Input
                value={metPerson}
                onChange={(e) => setMetPerson(e.target.value)}
                placeholder="Kemal Aydın"
              />
            </Field>
            <Field label="Ziyaret amacı">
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
          </div>

          <Field label="Özet" hint="Ne konuşuldu, kim ne dedi.">
            <Textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Sunucu odasını gezdik, yönetimle 40 dakika oturduk…"
              className="min-h-24"
            />
          </Field>

          <div className="rounded-lg border border-border bg-bg-subtle p-3">
            <div className="mb-2 flex items-center gap-1.5 text-[12px] font-medium text-warning">
              <AlertTriangle className="size-3.5" />
              Tespit edilen problemler
            </div>
            <Textarea
              value={problems}
              onChange={(e) => setProblems(e.target.value)}
              placeholder="Yedekleme yok. Sunucu 2012 ve destek dışı. Antivirüs lisansı bitmiş…"
              className="min-h-20 bg-bg-elevated"
            />
          </div>

          <div className="rounded-lg border border-border bg-bg-subtle p-3">
            <div className="mb-2 flex items-center gap-1.5 text-[12px] font-medium text-success">
              <Lightbulb className="size-3.5" />
              Potansiyel fırsatlar
            </div>
            <Textarea
              value={opportunities}
              onChange={(e) => setOpportunities(e.target.value)}
              placeholder="Yedekleme paketi, 30 kullanıcı M365 geçişi, ikinci şube kurulumu…"
              className="min-h-20 bg-bg-elevated"
            />
          </div>

          <Field label="Serbest notlar">
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Aklında kalan her şey…"
              className="min-h-16"
            />
          </Field>
        </div>

        {/* ---------------- meta ---------------- */}
        <div className="flex flex-col gap-4 lg:border-l lg:border-border lg:pl-5">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Ziyaret tarihi">
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </Field>
            <Field label="Saat">
              <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            </Field>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[12px] font-medium text-fg-muted">Süre</span>
            <div className="flex flex-wrap gap-1">
              {DURATIONS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDuration(d)}
                  className={cn(
                    "h-7 rounded-md border px-2.5 text-[12px] font-medium transition-colors",
                    duration === d
                      ? "border-accent bg-accent-subtle text-accent"
                      : "border-border bg-bg-elevated text-fg-muted hover:border-border-strong",
                  )}
                >
                  {d < 60 ? `${d} dk` : `${d / 60} sa`}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between">
              <span className="text-[12px] font-medium text-fg-muted">Ziyaret puanı</span>
              <span className="text-[11px] text-fg-subtle">
                {score >= 8 ? "Çok iyi geçti" : score >= 5 ? "İdare eder" : "Kötü geçti"}
              </span>
            </div>
            <ScorePicker value={score} onChange={setScore} />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[12px] font-medium text-fg-muted">Müşteri olma ihtimali</span>
            <ProbabilitySlider value={probability} onChange={setProbability} />
          </div>

          <div className="rounded-lg border border-accent-border bg-accent-subtle/60 p-3">
            <p className="mb-2 text-[12px] font-semibold text-accent">Sonraki adım</p>
            <div className="flex flex-col gap-3">
              <Field label="Ne yapılacak?">
                <Input
                  value={nextAction}
                  onChange={(e) => setNextAction(e.target.value)}
                  placeholder="Yedekleme teklifini Cuma'ya kadar gönder"
                  className="bg-bg-elevated"
                />
              </Field>
              <Field label="Sonraki ziyaret tarihi">
                <Input
                  type="date"
                  value={nextVisitDate}
                  onChange={(e) => setNextVisitDate(e.target.value)}
                  className="bg-bg-elevated"
                />
              </Field>
            </div>
            <p className="mt-2 text-[11px] text-accent/80">
              Doldurursan otomatik olarak görev + takvim kaydı açılır.
            </p>
          </div>
        </div>
      </DialogBody>

      <DialogFooter>
        {visit && (
          <Button type="button" variant="ghost" onClick={remove} className="mr-auto text-danger">
            <Trash2 /> Sil
          </Button>
        )}
        <Button type="button" variant="ghost" onClick={onDone}>
          Vazgeç
        </Button>
        <Button type="submit" variant="primary">
          {visit ? "Raporu güncelle" : "Raporu kaydet"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function VisitDialog() {
  const dialog = useUi((s) => s.visitDialog);
  const closeAll = useUi((s) => s.closeAll);
  const visit = useCrm((s) => s.visits.find((v) => v.id === dialog.visitId) ?? null);
  const today = useToday();

  return (
    <Dialog open={dialog.open} onOpenChange={(v) => !v && closeAll()}>
      <DialogContent size="xl">
        <VisitForm
          key={dialog.visitId ?? `${dialog.companyId ?? "new"}:${dialog.date ?? ""}`}
          visit={visit}
          initialCompanyId={dialog.companyId ?? null}
          initialDate={dialog.date ?? toDateKey(today)}
          onDone={closeAll}
        />
      </DialogContent>
    </Dialog>
  );
}
