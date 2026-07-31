"use client";

import * as React from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  pointerWithin,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { toast } from "sonner";
import { CalendarPlus, ClipboardPlus, GripVertical, MapPin, Plus } from "lucide-react";
import { Page, PageBody, PageToolbar } from "@/components/shared/page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";
import { CompanyAvatar } from "@/components/ui/misc";
import { ProbabilityBar } from "@/components/shared/status";
import { PIPELINE_STAGES, STATUS_META } from "@/lib/constants";
import { fmtMoney } from "@/lib/format";
import { currentProbability } from "@/lib/selectors";
import type { Company, CompanyStatus } from "@/lib/types";
import { useCrm } from "@/lib/store";
import { useUi } from "@/lib/ui-store";
import { cn, matches } from "@/lib/utils";

function CardBody({ company, probability }: { company: Company; probability: number | null }) {
  return (
    <>
      <div className="flex items-start gap-2">
        <CompanyAvatar name={company.name} size={24} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] leading-tight font-medium">{company.name}</p>
          <p className="truncate text-[11px] text-fg-subtle">{company.sector}</p>
        </div>
      </div>

      {company.address && (
        <p className="mt-2 flex items-center gap-1 truncate text-[11px] text-fg-muted">
          <MapPin className="size-3 shrink-0" />
          {company.address}
        </p>
      )}

      <div className="mt-2.5 flex items-center justify-between gap-2">
        {company.dealValue != null ? (
          <Badge variant="outline">{fmtMoney(company.dealValue, true)}/ay</Badge>
        ) : (
          <span className="text-[11px] text-fg-subtle">Tutar yok</span>
        )}
        {probability != null && <ProbabilityBar value={probability} />}
      </div>
    </>
  );
}

function KanbanCard({ company, probability }: { company: Company; probability: number | null }) {
  const openDetail = useUi((s) => s.openDetail);
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: company.id });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "group rounded-lg border border-border bg-bg-elevated p-2.5 transition-colors hover:border-border-strong",
        isDragging && "opacity-30",
      )}
    >
      <div className="flex items-start gap-1">
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`${company.name} kartını taşı`}
          className="-ml-1 cursor-grab touch-none rounded p-0.5 text-fg-subtle opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 active:cursor-grabbing"
        >
          <GripVertical className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={() => openDetail(company.id)}
          className="min-w-0 flex-1 text-left"
        >
          <CardBody company={company} probability={probability} />
        </button>
      </div>
    </div>
  );
}

function Column({
  stage,
  companies,
  probabilities,
}: {
  stage: CompanyStatus;
  companies: Company[];
  probabilities: Map<string, number | null>;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  const ui = useUi();
  const meta = STATUS_META[stage];
  const value = companies.reduce((sum, c) => sum + (c.dealValue ?? 0), 0);

  return (
    <div className="flex w-[276px] shrink-0 flex-col">
      <div className="mb-2 flex items-center gap-2 px-1">
        <span className={cn("size-2 rounded-full", meta.dot)} />
        <h2 className="text-[13px] font-semibold tracking-tight">{meta.label}</h2>
        <span className="text-[12px] text-fg-subtle tabular-nums">{companies.length}</span>
        {value > 0 && (
          <span className="ml-auto text-[11px] text-fg-subtle tabular-nums">
            {fmtMoney(value, true)}
          </span>
        )}
      </div>

      <div
        ref={setNodeRef}
        className={cn(
          "flex min-h-40 flex-1 flex-col gap-2 rounded-card border border-dashed border-transparent bg-bg-subtle p-2 transition-colors",
          isOver && "border-accent bg-accent-subtle/40",
        )}
      >
        {companies.map((c) => (
          <KanbanCard key={c.id} company={c} probability={probabilities.get(c.id) ?? null} />
        ))}

        {companies.length === 0 && (
          <p className="px-2 py-6 text-center text-[12px] text-fg-subtle">{meta.hint}</p>
        )}

        <Button
          size="sm"
          variant="ghost"
          className="mt-auto justify-start text-fg-subtle"
          onClick={() => ui.openCompany(null)}
        >
          <Plus /> Firma ekle
        </Button>
      </div>
    </div>
  );
}

export default function PipelinePage() {
  const snapshot = useCrm();
  const setCompanyStatus = useCrm((s) => s.setCompanyStatus);
  const ui = useUi();

  const [query, setQuery] = React.useState("");
  const [dragging, setDragging] = React.useState<Company | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  const probabilities = React.useMemo(() => {
    const map = new Map<string, number | null>();
    for (const c of snapshot.companies) map.set(c.id, currentProbability(snapshot, c.id));
    return map;
  }, [snapshot]);

  const visible = React.useMemo(
    () =>
      snapshot.companies.filter(
        (c) => !query || matches(`${c.name} ${c.sector} ${c.contactPerson} ${c.address}`, query),
      ),
    [snapshot.companies, query],
  );

  const byStage = React.useMemo(() => {
    const map = new Map<CompanyStatus, Company[]>();
    for (const stage of PIPELINE_STAGES) {
      map.set(
        stage,
        visible
          .filter((c) => c.status === stage)
          .sort(
            (a, b) =>
              (probabilities.get(b.id) ?? 0) - (probabilities.get(a.id) ?? 0) ||
              (b.dealValue ?? 0) - (a.dealValue ?? 0),
          ),
      );
    }
    return map;
  }, [visible, probabilities]);

  const lost = visible.filter((c) => c.status === "lost");

  const onDragStart = (e: DragStartEvent) => {
    document.body.classList.add("dnd-dragging");
    setDragging(snapshot.companies.find((c) => c.id === e.active.id) ?? null);
  };

  const onDragEnd = (e: DragEndEvent) => {
    document.body.classList.remove("dnd-dragging");
    setDragging(null);

    const stage = e.over?.id as CompanyStatus | undefined;
    const company = snapshot.companies.find((c) => c.id === e.active.id);
    if (!stage || !company || company.status === stage) return;

    void setCompanyStatus(company.id, stage);
    toast.success(`${company.name} → ${STATUS_META[stage].label}`, {
      description:
        stage === "customer"
          ? "Tebrikler, bir müşteri daha 🎉"
          : stage === "proposal"
            ? "Teklifi takip etmeyi unutma."
            : undefined,
      action:
        stage !== company.status
          ? {
              label: "Geri al",
              onClick: () => void setCompanyStatus(company.id, company.status),
            }
          : undefined,
    });
  };

  return (
    <Page>
      <PageToolbar>
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Pipeline'da ara…"
          className="max-w-56"
        />
        <p className="hidden text-[12px] text-fg-subtle md:block">
          Kartı tutup sürükleyerek aşama değiştir.
        </p>
        <div className="ml-auto flex gap-1.5">
          <Button size="sm" onClick={() => ui.openVisit({})}>
            <ClipboardPlus />
            <span className="hidden sm:inline">Rapor</span>
          </Button>
          <Button size="sm" variant="primary" onClick={() => ui.openPlan({})}>
            <CalendarPlus />
            <span className="hidden sm:inline">Planla</span>
          </Button>
        </div>
      </PageToolbar>

      <PageBody className="overflow-x-auto">
        <DndContext
          sensors={sensors}
          collisionDetection={pointerWithin}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
          onDragCancel={() => {
            document.body.classList.remove("dnd-dragging");
            setDragging(null);
          }}
        >
          <div className="flex min-h-full items-stretch gap-3">
            {PIPELINE_STAGES.map((stage) => (
              <Column
                key={stage}
                stage={stage}
                companies={byStage.get(stage) ?? []}
                probabilities={probabilities}
              />
            ))}
            <Column stage="lost" companies={lost} probabilities={probabilities} />
          </div>

          <DragOverlay dropAnimation={{ duration: 160, easing: "cubic-bezier(0.16,1,0.3,1)" }}>
            {dragging && (
              <div className="w-[252px] rotate-1 rounded-lg border border-accent-border bg-bg-elevated p-2.5 shadow-[var(--shadow-pop)]">
                <CardBody company={dragging} probability={probabilities.get(dragging.id) ?? null} />
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </PageBody>
    </Page>
  );
}
