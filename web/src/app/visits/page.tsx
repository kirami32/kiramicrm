"use client";

import * as React from "react";
import { ClipboardList, ClipboardPlus, Search } from "lucide-react";
import { Page, PageBody, PageToolbar } from "@/components/shared/page";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/field";
import { EmptyState, Stat } from "@/components/ui/misc";
import { VisitCard } from "@/components/shared/visit-card";
import { PURPOSE_META } from "@/lib/constants";
import { VISIT_PURPOSES, type VisitPurpose } from "@/lib/types";
import { fmtDuration } from "@/lib/format";
import { useCrm } from "@/lib/store";
import { useUi } from "@/lib/ui-store";
import { useToday } from "@/lib/today";
import { addDays, matches } from "@/lib/utils";

type Range = "all" | "30" | "90";

export default function VisitsPage() {
  const visits = useCrm((s) => s.visits);
  const companies = useCrm((s) => s.companies);
  const ui = useUi();
  const today = useToday();

  const [query, setQuery] = React.useState("");
  const [purpose, setPurpose] = React.useState<VisitPurpose | "">("");
  const [range, setRange] = React.useState<Range>("all");
  const [minScore, setMinScore] = React.useState(0);

  const filtered = React.useMemo(() => {
    const cutoff = range === "all" ? 0 : addDays(today, -Number(range)).getTime();

    return visits
      .filter((v) => {
        if (purpose && v.purpose !== purpose) return false;
        if (v.score < minScore) return false;
        if (cutoff && new Date(v.visitDate).getTime() < cutoff) return false;
        if (query) {
          const company = companies.find((c) => c.id === v.companyId);
          const haystack = `${company?.name ?? ""} ${v.metPerson} ${v.summary} ${v.problems} ${v.opportunities} ${v.nextAction} ${v.notes}`;
          if (!matches(haystack, query)) return false;
        }
        return true;
      })
      .sort((a, b) => b.visitDate.localeCompare(a.visitDate));
  }, [visits, companies, query, purpose, range, minScore, today]);

  const avg = (nums: number[]) =>
    nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;

  return (
    <Page>
      <PageToolbar>
        <div className="relative min-w-44 flex-1 sm:max-w-72">
          <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-fg-subtle" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rapor içinde ara…"
            className="pl-8"
          />
        </div>

        <NativeSelect
          value={purpose}
          onChange={(e) => setPurpose(e.target.value as VisitPurpose | "")}
          className="w-40"
          aria-label="Ziyaret amacı"
        >
          <option value="">Tüm amaçlar</option>
          {VISIT_PURPOSES.map((p) => (
            <option key={p} value={p}>
              {PURPOSE_META[p].label}
            </option>
          ))}
        </NativeSelect>

        <NativeSelect
          value={range}
          onChange={(e) => setRange(e.target.value as Range)}
          className="w-32"
          aria-label="Dönem"
        >
          <option value="all">Tüm zamanlar</option>
          <option value="30">Son 30 gün</option>
          <option value="90">Son 90 gün</option>
        </NativeSelect>

        <NativeSelect
          value={minScore}
          onChange={(e) => setMinScore(Number(e.target.value))}
          className="w-32"
          aria-label="Minimum puan"
        >
          <option value={0}>Tüm puanlar</option>
          <option value={5}>5+ puan</option>
          <option value={8}>8+ puan</option>
        </NativeSelect>

        <Button size="sm" variant="primary" className="ml-auto" onClick={() => ui.openVisit({})}>
          <ClipboardPlus />
          <span className="hidden sm:inline">Rapor yaz</span>
        </Button>
      </PageToolbar>

      <PageBody className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3 rounded-card border border-border bg-bg-elevated p-4 sm:grid-cols-4">
          <Stat label="Rapor" value={filtered.length} hint={`toplam ${visits.length}`} />
          <Stat
            label="Ortalama puan"
            value={avg(filtered.map((v) => v.score)).toFixed(1)}
            hint="10 üzerinden"
          />
          <Stat
            label="Ortalama süre"
            value={fmtDuration(Math.round(avg(filtered.map((v) => v.durationMinutes))))}
          />
          <Stat
            label="Ortalama ihtimal"
            value={`%${Math.round(avg(filtered.map((v) => v.probability)))}`}
            hint="müşteri olma"
          />
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title={visits.length ? "Filtreye uyan rapor yok" : "Henüz ziyaret raporu yok"}
            description={
              visits.length
                ? "Filtreleri gevşetmeyi dene."
                : "Her ziyaretin ardından rapor yaz — hafızan değil, bu sayfa hatırlasın."
            }
            action={
              <Button size="sm" variant="primary" onClick={() => ui.openVisit({})}>
                <ClipboardPlus /> Rapor yaz
              </Button>
            }
          />
        ) : (
          <div className="grid gap-3 2xl:grid-cols-2">
            {filtered.map((v) => (
              <VisitCard key={v.id} visit={v} />
            ))}
          </div>
        )}
      </PageBody>
    </Page>
  );
}
