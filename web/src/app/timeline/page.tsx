"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { Page, PageBody, PageToolbar } from "@/components/shared/page";
import { Input, NativeSelect } from "@/components/ui/field";
import { ActivityTimeline } from "@/components/shared/activity-timeline";
import { CompanyPicker } from "@/components/shared/company-picker";
import { ACTIVITY_META } from "@/lib/constants";
import { ACTIVITY_TYPES, type ActivityType } from "@/lib/types";
import { useCrm } from "@/lib/store";
import { matches } from "@/lib/utils";

export default function TimelinePage() {
  const activities = useCrm((s) => s.activities);
  const companies = useCrm((s) => s.companies);

  const [query, setQuery] = React.useState("");
  const [type, setType] = React.useState<ActivityType | "">("");
  const [companyId, setCompanyId] = React.useState<string | null>(null);

  const filtered = React.useMemo(
    () =>
      activities
        .filter((a) => {
          if (type && a.type !== type) return false;
          if (companyId && a.companyId !== companyId) return false;
          if (query) {
            const company = companies.find((c) => c.id === a.companyId);
            if (!matches(`${a.title} ${a.description} ${company?.name ?? ""}`, query)) return false;
          }
          return true;
        })
        .sort((a, b) => b.at.localeCompare(a.at))
        .slice(0, 400),
    [activities, companies, query, type, companyId],
  );

  return (
    <Page>
      <PageToolbar>
        <div className="relative min-w-44 flex-1 sm:max-w-64">
          <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-fg-subtle" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Akışta ara…"
            className="pl-8"
          />
        </div>

        <div className="w-56">
          <CompanyPicker
            value={companyId}
            onChange={setCompanyId}
            allowEmpty
            placeholder="Tüm firmalar"
          />
        </div>

        <NativeSelect
          value={type}
          onChange={(e) => setType(e.target.value as ActivityType | "")}
          className="w-44"
          aria-label="Hareket tipi"
        >
          <option value="">Tüm hareketler</option>
          {ACTIVITY_TYPES.map((t) => (
            <option key={t} value={t}>
              {ACTIVITY_META[t].label}
            </option>
          ))}
        </NativeSelect>

        <span className="ml-auto text-[12px] text-fg-subtle">{filtered.length} kayıt</span>
      </PageToolbar>

      <PageBody>
        <div className="mx-auto max-w-3xl">
          <ActivityTimeline
            activities={filtered}
            showCompany
            emptyTitle="Kayıt yok"
            emptyDescription="Firma ekledikçe, ziyaret yaptıkça ve görev kapattıkça burası dolar."
          />
        </div>
      </PageBody>
    </Page>
  );
}
