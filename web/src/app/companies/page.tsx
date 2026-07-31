"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpDown,
  Building2,
  CalendarPlus,
  ClipboardPlus,
  LayoutGrid,
  List,
  MapPin,
  MoreHorizontal,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { Page, PageBody, PageToolbar } from "@/components/shared/page";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";
import { CompanyAvatar, EmptyState } from "@/components/ui/misc";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import { StatusBadge } from "@/components/shared/status";
import { COMPANY_STATUSES, type Company, type CompanyStatus } from "@/lib/types";
import { SECTORS, STATUS_META } from "@/lib/constants";
import { fmtDate, fmtMoney, fmtRelative } from "@/lib/format";
import { useCrm } from "@/lib/store";
import { useUi } from "@/lib/ui-store";
import { useTodayKey } from "@/lib/today";
import { cn, matches } from "@/lib/utils";

type SortKey = "name" | "status" | "nextVisit" | "value" | "recent";

const SORT_LABELS: Record<SortKey, string> = {
  recent: "Son güncellenen",
  name: "İsim (A→Z)",
  status: "Huni sırası",
  nextVisit: "Sonraki ziyaret",
  value: "Potansiyel (₺)",
};

const STAGE_ORDER: Record<CompanyStatus, number> = {
  proposal: 0,
  interested: 1,
  contacted: 2,
  lead: 3,
  customer: 4,
  lost: 5,
};

function RowMenu({ company }: { company: Company }) {
  const ui = useUi();
  const deleteCompany = useCrm((s) => s.deleteCompany);
  return (
    <Menu>
      <MenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Firma işlemleri"
          onClick={(e) => e.stopPropagation()}
        >
          <MoreHorizontal />
        </Button>
      </MenuTrigger>
      <MenuContent align="end">
        <MenuItem onSelect={() => ui.openVisit({ companyId: company.id })}>
          <ClipboardPlus /> Ziyaret raporu
        </MenuItem>
        <MenuItem onSelect={() => ui.openPlan({ companyId: company.id })}>
          <CalendarPlus /> Ziyaret planla
        </MenuItem>
        <MenuItem onSelect={() => ui.openCompany(company.id)}>
          <Pencil /> Düzenle
        </MenuItem>
        <MenuSeparator />
        {company.phone && (
          <MenuItem asChild>
            <a href={`tel:${company.phone.replace(/\s/g, "")}`}>
              <Phone /> Ara
            </a>
          </MenuItem>
        )}
        {company.mapsUrl && (
          <MenuItem asChild>
            <a href={company.mapsUrl} target="_blank" rel="noreferrer">
              <MapPin /> Yol tarifi
            </a>
          </MenuItem>
        )}
        <MenuSeparator />
        <MenuItem danger onSelect={() => void deleteCompany(company.id)}>
          <Trash2 /> Sil
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}

function CompanyCard({ company }: { company: Company }) {
  const openDetail = useUi((s) => s.openDetail);
  return (
    <article
      onClick={() => openDetail(company.id)}
      className="group flex cursor-pointer flex-col rounded-card border border-border bg-bg-elevated p-3.5 transition-colors hover:border-border-strong hover:bg-bg-hover"
    >
      <div className="flex items-start gap-2.5">
        <CompanyAvatar name={company.name} size={34} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[13px] font-semibold tracking-tight">{company.name}</h3>
          <p className="truncate text-[11px] text-fg-subtle">
            {company.sector}
            {company.employees ? ` · ${company.employees} kişi` : ""}
          </p>
        </div>
        <div onClick={(e) => e.stopPropagation()}>
          <RowMenu company={company} />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <StatusBadge status={company.status} />
        {company.dealValue != null && (
          <Badge variant="outline">{fmtMoney(company.dealValue, true)}/ay</Badge>
        )}
      </div>

      <div className="mt-3 flex flex-col gap-1 border-t border-border pt-2.5 text-[11px] text-fg-muted">
        {company.contactPerson && <span className="truncate">{company.contactPerson}</span>}
        {company.address && (
          <span className="flex items-center gap-1 truncate">
            <MapPin className="size-3 shrink-0" />
            {company.address}
          </span>
        )}
        <span className="text-fg-subtle">
          {company.nextVisitAt
            ? `Sonraki ziyaret ${fmtDate(company.nextVisitAt)}`
            : `Güncellendi ${fmtRelative(company.updatedAt)}`}
        </span>
      </div>
    </article>
  );
}

function CompaniesView() {
  const params = useSearchParams();
  const companies = useCrm((s) => s.companies);
  const ui = useUi();

  const [query, setQuery] = React.useState("");
  const [sector, setSector] = React.useState("");
  const [sort, setSort] = React.useState<SortKey>("recent");
  const [view, setView] = React.useState<"table" | "grid">("table");

  // Deep links from the dashboard funnel land here with ?status=…, which seeds
  // the filter until the user touches it. Derived, so no resetting effect.
  const [picked, setPicked] = React.useState<CompanyStatus[] | null>(null);
  const fromUrl = params.get("status");
  const seeded =
    fromUrl && COMPANY_STATUSES.includes(fromUrl as CompanyStatus)
      ? [fromUrl as CompanyStatus]
      : [];
  const statuses = picked ?? seeded;

  const toggleStatus = (s: CompanyStatus) =>
    setPicked(statuses.includes(s) ? statuses.filter((x) => x !== s) : [...statuses, s]);

  const filtered = React.useMemo(() => {
    const list = companies.filter((c) => {
      if (statuses.length && !statuses.includes(c.status)) return false;
      if (sector && c.sector !== sector) return false;
      if (
        query &&
        !matches(
          `${c.name} ${c.sector} ${c.contactPerson} ${c.address} ${c.currentProvider} ${c.email}`,
          query,
        )
      )
        return false;
      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      switch (sort) {
        case "name":
          return a.name.localeCompare(b.name, "tr");
        case "status":
          return STAGE_ORDER[a.status] - STAGE_ORDER[b.status] || a.name.localeCompare(b.name, "tr");
        case "nextVisit":
          return (a.nextVisitAt ?? "9999").localeCompare(b.nextVisitAt ?? "9999");
        case "value":
          return (b.dealValue ?? -1) - (a.dealValue ?? -1);
        default:
          return b.updatedAt.localeCompare(a.updatedAt);
      }
    });
    return sorted;
  }, [companies, statuses, sector, query, sort]);

  const hasFilters = statuses.length > 0 || !!sector || !!query;
  const todayKey = useTodayKey();

  return (
    <Page>
      <PageToolbar>
        <div className="relative min-w-44 flex-1 sm:max-w-72">
          <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-fg-subtle" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Firma, yetkili, sektör, adres…"
            className="pl-8"
          />
        </div>

        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
          {COMPANY_STATUSES.map((s) => {
            const active = statuses.includes(s);
            const count = companies.filter((c) => c.status === s).length;
            return (
              <button
                key={s}
                type="button"
                onClick={() => toggleStatus(s)}
                className={cn(
                  "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md border px-2 text-[12px] font-medium transition-colors",
                  active
                    ? "border-accent-border bg-accent-subtle text-accent"
                    : "border-border bg-bg-elevated text-fg-muted hover:border-border-strong hover:text-fg",
                )}
              >
                <span className={cn("size-1.5 rounded-full", STATUS_META[s].dot)} />
                {STATUS_META[s].label}
                <span className="text-fg-subtle tabular-nums">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="ml-auto flex items-center gap-1.5">
          <NativeSelect
            value={sector}
            onChange={(e) => setSector(e.target.value)}
            className="w-36"
            aria-label="Sektör"
          >
            <option value="">Tüm sektörler</option>
            {SECTORS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </NativeSelect>

          <Menu>
            <MenuTrigger asChild>
              <Button size="sm" variant="secondary">
                <ArrowUpDown />
                <span className="hidden lg:inline">{SORT_LABELS[sort]}</span>
              </Button>
            </MenuTrigger>
            <MenuContent align="end">
              {(Object.keys(SORT_LABELS) as SortKey[]).map((k) => (
                <MenuItem key={k} onSelect={() => setSort(k)}>
                  {SORT_LABELS[k]}
                  {sort === k && <span className="ml-auto text-accent">✓</span>}
                </MenuItem>
              ))}
            </MenuContent>
          </Menu>

          <div className="flex overflow-hidden rounded-md border border-border">
            <button
              type="button"
              onClick={() => setView("table")}
              aria-label="Liste görünümü"
              className={cn(
                "flex size-7 items-center justify-center transition-colors",
                view === "table" ? "bg-bg-active text-fg" : "text-fg-subtle hover:bg-bg-hover",
              )}
            >
              <List className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setView("grid")}
              aria-label="Kart görünümü"
              className={cn(
                "flex size-7 items-center justify-center border-l border-border transition-colors",
                view === "grid" ? "bg-bg-active text-fg" : "text-fg-subtle hover:bg-bg-hover",
              )}
            >
              <LayoutGrid className="size-3.5" />
            </button>
          </div>

          <Button size="sm" variant="primary" onClick={() => ui.openCompany(null)}>
            <Plus />
            <span className="hidden sm:inline">Yeni firma</span>
          </Button>
        </div>
      </PageToolbar>

      {hasFilters && (
        <div className="flex items-center gap-2 border-b border-border px-4 py-2 text-[12px] text-fg-muted sm:px-6">
          <span>
            <strong className="font-semibold text-fg tabular-nums">{filtered.length}</strong> firma
            listeleniyor
          </span>
          <Button
            size="xs"
            variant="ghost"
            onClick={() => {
              setPicked([]);
              setSector("");
              setQuery("");
            }}
          >
            <X /> Filtreleri temizle
          </Button>
        </div>
      )}

      <PageBody padded={view === "grid"}>
        {filtered.length === 0 ? (
          <EmptyState
            icon={Building2}
            title={hasFilters ? "Eşleşen firma yok" : "Henüz firma eklemedin"}
            description={
              hasFilters
                ? "Filtreleri gevşetmeyi dene."
                : "İlk 100 müşteriye giden yol ilk firmayla başlar."
            }
            action={
              <Button size="sm" variant="primary" onClick={() => ui.openCompany(null)}>
                <Plus /> Firma ekle
              </Button>
            }
          />
        ) : view === "grid" ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {filtered.map((c) => (
              <CompanyCard key={c.id} company={c} />
            ))}
          </div>
        ) : (
          <table className="w-full border-collapse">
            <thead className="sticky top-0 z-10 bg-bg-subtle/95 backdrop-blur">
              <tr className="border-b border-border text-left">
                {["Firma", "Yetkili", "Durum", "Sonraki ziyaret", "Potansiyel", "Mevcut BT", ""].map(
                  (h, i) => (
                    <th
                      key={h || i}
                      className={cn(
                        "px-3 py-2 text-[11px] font-medium tracking-wide text-fg-subtle uppercase whitespace-nowrap",
                        i > 2 && "hidden lg:table-cell",
                        i === 1 && "hidden sm:table-cell",
                      )}
                    >
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => {
                const overdue = c.nextVisitAt && c.nextVisitAt < todayKey;
                return (
                  <tr
                    key={c.id}
                    onClick={() => ui.openDetail(c.id)}
                    className="group cursor-pointer border-b border-border transition-colors hover:bg-bg-hover"
                  >
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2.5">
                        <CompanyAvatar name={c.name} size={26} />
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium">{c.name}</p>
                          <p className="truncate text-[11px] text-fg-subtle">
                            {c.sector}
                            {c.employees ? ` · ${c.employees} kişi` : ""}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-3 py-2 sm:table-cell">
                      <p className="truncate text-[13px]">{c.contactPerson || "—"}</p>
                      <p className="truncate text-[11px] text-fg-subtle">{c.phone}</p>
                    </td>
                    <td className="px-3 py-2">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="hidden px-3 py-2 lg:table-cell">
                      {c.nextVisitAt ? (
                        <span
                          className={cn(
                            "text-[12px] whitespace-nowrap",
                            overdue ? "text-danger" : "text-fg-muted",
                          )}
                        >
                          {fmtDate(c.nextVisitAt)}
                        </span>
                      ) : (
                        <span className="text-[12px] text-fg-subtle">—</span>
                      )}
                    </td>
                    <td className="hidden px-3 py-2 text-[12px] whitespace-nowrap tabular-nums lg:table-cell">
                      {c.dealValue != null ? `${fmtMoney(c.dealValue, true)}/ay` : "—"}
                    </td>
                    <td className="hidden max-w-40 truncate px-3 py-2 text-[12px] text-fg-muted lg:table-cell">
                      {c.currentProvider || "—"}
                    </td>
                    <td className="px-2 py-2 text-right">
                      <div
                        className="opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <RowMenu company={c} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </PageBody>
    </Page>
  );
}

export default function CompaniesPage() {
  return (
    <React.Suspense fallback={null}>
      <CompaniesView />
    </React.Suspense>
  );
}
