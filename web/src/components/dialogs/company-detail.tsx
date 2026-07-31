"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { toast } from "sonner";
import {
  Building2,
  CalendarPlus,
  CheckSquare,
  ClipboardPlus,
  Globe,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  ShieldQuestion,
  StickyNote,
  Users,
} from "lucide-react";
import { SheetContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CompanyAvatar, EmptyState, Separator } from "@/components/ui/misc";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/misc";
import { StatusSelect } from "@/components/shared/status";
import { ActivityTimeline } from "@/components/shared/activity-timeline";
import { VisitCard } from "@/components/shared/visit-card";
import { TaskRow } from "@/components/shared/task-row";
import { NoteCard } from "@/components/shared/note-card";
import { PURPOSE_META, STATUS_META } from "@/lib/constants";
import { fmtDate, fmtMoney, fmtRelative } from "@/lib/format";
import { companyPlans, companyTimeline, companyVisits, currentProbability } from "@/lib/selectors";
import { useCrm } from "@/lib/store";
import { useUi } from "@/lib/ui-store";
import { useTodayKey } from "@/lib/today";

function ContactRow({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  href?: string;
}) {
  if (!value) return null;
  const body = <span className="truncate text-[13px] text-fg">{value}</span>;
  return (
    <div className="flex items-center gap-2.5 py-1.5">
      <Icon className="size-3.5 shrink-0 text-fg-subtle" />
      <span className="w-24 shrink-0 text-[12px] text-fg-subtle">{label}</span>
      {href ? (
        <a
          href={href}
          target={href.startsWith("http") ? "_blank" : undefined}
          rel="noreferrer"
          className="truncate text-[13px] text-accent hover:underline"
        >
          {value}
        </a>
      ) : (
        body
      )}
    </div>
  );
}

export function CompanyDetail() {
  const companyId = useUi((s) => s.detailCompanyId);
  const ui = useUi();
  const snapshot = useCrm();
  const company = snapshot.companies.find((c) => c.id === companyId) ?? null;

  const visits = React.useMemo(
    () => (company ? companyVisits(snapshot, company.id) : []),
    [snapshot, company],
  );
  const plans = React.useMemo(
    () => (company ? companyPlans(snapshot, company.id) : []),
    [snapshot, company],
  );
  const timeline = React.useMemo(
    () => (company ? companyTimeline(snapshot, company.id) : []),
    [snapshot, company],
  );
  const tasks = snapshot.tasks.filter((t) => t.companyId === company?.id);
  const notes = snapshot.notes.filter((n) => n.companyId === company?.id);
  const probability = company ? currentProbability(snapshot, company.id) : null;

  const todayKey = useTodayKey();
  const upcoming = plans
    .filter((p) => p.status === "planned" && p.date >= todayKey)
    .sort((a, b) => a.date.localeCompare(b.date))[0];

  return (
    <DialogPrimitive.Root open={!!company} onOpenChange={(v) => !v && ui.openDetail(null)}>
      {company && (
        <SheetContent aria-describedby={undefined}>
          <DialogPrimitive.Title className="sr-only">{company.name}</DialogPrimitive.Title>

          {/* ---------------- header ---------------- */}
          <div className="shrink-0 border-b border-border px-5 pt-5 pb-4 pr-12">
            <div className="flex items-start gap-3">
              <CompanyAvatar name={company.name} size={42} />
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-[17px] font-semibold tracking-tight">{company.name}</h2>
                <p className="mt-0.5 truncate text-[12px] text-fg-muted">
                  {company.sector}
                  {company.employees ? ` · ${company.employees} çalışan` : ""}
                  {company.address ? ` · ${company.address}` : ""}
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <StatusSelect
                value={company.status}
                onChange={(status) => {
                  void useCrm.getState().setCompanyStatus(company.id, status);
                  toast.success(`${company.name} → ${STATUS_META[status].label}`);
                }}
              />
              {company.dealValue != null && (
                <Badge variant="accent">{fmtMoney(company.dealValue)}/ay</Badge>
              )}
              {probability != null && <Badge variant="outline">Kapanma %{probability}</Badge>}
              {upcoming && (
                <Badge variant="info">Sonraki ziyaret {fmtDate(upcoming.date)}</Badge>
              )}
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              <Button
                size="sm"
                variant="primary"
                onClick={() => ui.openVisit({ companyId: company.id })}
              >
                <ClipboardPlus /> Ziyaret raporu
              </Button>
              <Button size="sm" onClick={() => ui.openPlan({ companyId: company.id })}>
                <CalendarPlus /> Planla
              </Button>
              <Button size="sm" variant="ghost" onClick={() => ui.openCompany(company.id)}>
                <Pencil /> Düzenle
              </Button>
              {company.phone && (
                <Button size="sm" variant="ghost" asChild>
                  <a href={`tel:${company.phone.replace(/\s/g, "")}`}>
                    <Phone /> Ara
                  </a>
                </Button>
              )}
              {company.mapsUrl && (
                <Button size="sm" variant="ghost" asChild>
                  <a href={company.mapsUrl} target="_blank" rel="noreferrer">
                    <MapPin /> Yol tarifi
                  </a>
                </Button>
              )}
            </div>
          </div>

          {/* ---------------- tabs ---------------- */}
          <Tabs defaultValue="overview" className="flex min-h-0 flex-1 flex-col">
            <TabsList className="shrink-0 px-5">
              <TabsTrigger value="overview">Özet</TabsTrigger>
              <TabsTrigger value="timeline">
                Akış
                <span className="ml-1.5 text-[11px] text-fg-subtle">{timeline.length}</span>
              </TabsTrigger>
              <TabsTrigger value="visits">
                Ziyaretler
                <span className="ml-1.5 text-[11px] text-fg-subtle">{visits.length}</span>
              </TabsTrigger>
              <TabsTrigger value="tasks">
                Görevler
                <span className="ml-1.5 text-[11px] text-fg-subtle">{tasks.length}</span>
              </TabsTrigger>
              <TabsTrigger value="notes">
                Notlar
                <span className="ml-1.5 text-[11px] text-fg-subtle">{notes.length}</span>
              </TabsTrigger>
            </TabsList>

            <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6">
              <TabsContent value="overview">
                <div className="rounded-card border border-border bg-bg-subtle px-3 py-1.5">
                  <ContactRow icon={Users} label="Yetkili" value={company.contactPerson} />
                  <ContactRow
                    icon={Phone}
                    label="Telefon"
                    value={company.phone}
                    href={company.phone ? `tel:${company.phone.replace(/\s/g, "")}` : undefined}
                  />
                  <ContactRow
                    icon={Mail}
                    label="E-posta"
                    value={company.email}
                    href={company.email ? `mailto:${company.email}` : undefined}
                  />
                  <ContactRow
                    icon={Globe}
                    label="Web"
                    value={company.website}
                    href={company.website}
                  />
                  <ContactRow
                    icon={MapPin}
                    label="Adres"
                    value={company.address}
                    href={company.mapsUrl || undefined}
                  />
                  <ContactRow
                    icon={ShieldQuestion}
                    label="Mevcut BT"
                    value={company.currentProvider}
                  />
                  <ContactRow
                    icon={Building2}
                    label="Eklendi"
                    value={`${fmtDate(company.createdAt)} (${fmtRelative(company.createdAt)})`}
                  />
                </div>

                {company.notes && (
                  <>
                    <Separator className="my-4" />
                    <p className="mb-1.5 text-[11px] font-semibold tracking-wide text-fg-subtle uppercase">
                      Firma notu
                    </p>
                    <p className="text-[13px] leading-relaxed whitespace-pre-line text-fg-muted">
                      {company.notes}
                    </p>
                  </>
                )}

                {plans.filter((p) => p.status === "planned").length > 0 && (
                  <>
                    <Separator className="my-4" />
                    <p className="mb-2 text-[11px] font-semibold tracking-wide text-fg-subtle uppercase">
                      Planlanan ziyaretler
                    </p>
                    <div className="flex flex-col gap-1.5">
                      {plans
                        .filter((p) => p.status === "planned")
                        .map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => ui.openPlan({ planId: p.id })}
                            className="flex items-center gap-3 rounded-lg border border-border bg-bg-elevated px-3 py-2 text-left transition-colors hover:border-border-strong"
                          >
                            <CalendarPlus className="size-3.5 shrink-0 text-info" />
                            <span className="text-[13px] font-medium">{fmtDate(p.date)}</span>
                            <span className="text-[12px] text-fg-muted">{p.startTime}</span>
                            <Badge className="ml-auto">{PURPOSE_META[p.purpose].short}</Badge>
                          </button>
                        ))}
                    </div>
                  </>
                )}
              </TabsContent>

              <TabsContent value="timeline">
                <ActivityTimeline
                  activities={timeline}
                  emptyTitle="Bu firmada henüz hareket yok"
                  emptyDescription="Ziyaret raporu yazdığında burada otomatik olarak görünecek."
                />
              </TabsContent>

              <TabsContent value="visits">
                {visits.length === 0 ? (
                  <EmptyState
                    icon={ClipboardPlus}
                    title="Ziyaret raporu yok"
                    description="İlk ziyaretini yaptıktan sonra raporu buraya yaz."
                    action={
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => ui.openVisit({ companyId: company.id })}
                      >
                        <Plus /> Rapor yaz
                      </Button>
                    }
                  />
                ) : (
                  <div className="flex flex-col gap-3">
                    {visits.map((v) => (
                      <VisitCard key={v.id} visit={v} showCompany={false} />
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="tasks">
                <div className="mb-3">
                  <Button size="sm" onClick={() => ui.openTask({ companyId: company.id })}>
                    <Plus /> Görev ekle
                  </Button>
                </div>
                {tasks.length === 0 ? (
                  <EmptyState icon={CheckSquare} title="Görev yok" />
                ) : (
                  <div className="overflow-hidden rounded-card border border-border">
                    {tasks.map((t) => (
                      <TaskRow key={t.id} task={t} showCompany={false} />
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="notes">
                <div className="mb-3">
                  <Button size="sm" onClick={() => ui.openNote({ companyId: company.id })}>
                    <Plus /> Not ekle
                  </Button>
                </div>
                {notes.length === 0 ? (
                  <EmptyState icon={StickyNote} title="Not yok" />
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {notes.map((n) => (
                      <NoteCard key={n.id} note={n} showCompany={false} />
                    ))}
                  </div>
                )}
              </TabsContent>
            </div>
          </Tabs>
        </SheetContent>
      )}
    </DialogPrimitive.Root>
  );
}
