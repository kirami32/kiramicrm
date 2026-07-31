"use client";

import * as React from "react";
import { Plus, Search, StickyNote } from "lucide-react";
import { Page, PageBody, PageToolbar, SectionTitle } from "@/components/shared/page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { EmptyState } from "@/components/ui/misc";
import { NoteCard } from "@/components/shared/note-card";
import { CompanyPicker } from "@/components/shared/company-picker";
import { useCrm } from "@/lib/store";
import { useUi } from "@/lib/ui-store";
import { matches } from "@/lib/utils";

export default function NotesPage() {
  const notes = useCrm((s) => s.notes);
  const companies = useCrm((s) => s.companies);
  const ui = useUi();

  const [query, setQuery] = React.useState("");
  const [companyId, setCompanyId] = React.useState<string | null>(null);

  const filtered = React.useMemo(
    () =>
      notes
        .filter((n) => {
          if (companyId && n.companyId !== companyId) return false;
          if (query) {
            const company = companies.find((c) => c.id === n.companyId);
            if (!matches(`${n.title} ${n.content} ${company?.name ?? ""}`, query)) return false;
          }
          return true;
        })
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [notes, companies, query, companyId],
  );

  const pinned = filtered.filter((n) => n.pinned);
  const rest = filtered.filter((n) => !n.pinned);

  return (
    <Page>
      <PageToolbar>
        <div className="relative min-w-44 flex-1 sm:max-w-64">
          <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-fg-subtle" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Notlarda ara…"
            className="pl-8"
          />
        </div>

        <div className="w-56">
          <CompanyPicker
            value={companyId}
            onChange={setCompanyId}
            allowEmpty
            placeholder="Tüm notlar"
          />
        </div>

        <Button size="sm" variant="primary" className="ml-auto" onClick={() => ui.openNote({})}>
          <Plus />
          <span className="hidden sm:inline">Not ekle</span>
        </Button>
      </PageToolbar>

      <PageBody className="flex flex-col gap-6">
        {filtered.length === 0 ? (
          <EmptyState
            icon={StickyNote}
            title={notes.length ? "Eşleşen not yok" : "Henüz not yok"}
            description="Fiyat listesi, itiraz cevapları, bölge planı — aklında tutmak istediğin her şey."
            action={
              <Button size="sm" variant="primary" onClick={() => ui.openNote({})}>
                <Plus /> Not ekle
              </Button>
            }
          />
        ) : (
          <>
            {pinned.length > 0 && (
              <section>
                <SectionTitle>Sabitlenenler</SectionTitle>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                  {pinned.map((n) => (
                    <NoteCard key={n.id} note={n} />
                  ))}
                </div>
              </section>
            )}

            {rest.length > 0 && (
              <section>
                {pinned.length > 0 && <SectionTitle>Tüm notlar</SectionTitle>}
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                  {rest.map((n) => (
                    <NoteCard key={n.id} note={n} />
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
