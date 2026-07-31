"use client";

import * as React from "react";
import * as Popover from "@radix-ui/react-popover";
import { Command } from "cmdk";
import { Check, ChevronsUpDown, Search } from "lucide-react";
import { CompanyAvatar } from "@/components/ui/misc";
import { StatusDot } from "@/components/shared/status";
import { useCrm } from "@/lib/store";
import { cn, matches } from "@/lib/utils";

export function CompanyPicker({
  value,
  onChange,
  placeholder = "Firma seç…",
  allowEmpty,
  className,
}: {
  value: string | null;
  onChange: (companyId: string | null) => void;
  placeholder?: string;
  allowEmpty?: boolean;
  className?: string;
}) {
  const companies = useCrm((s) => s.companies);
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");

  const selected = companies.find((c) => c.id === value) ?? null;
  const results = React.useMemo(
    () =>
      companies
        .filter((c) => !query || matches(`${c.name} ${c.sector} ${c.contactPerson}`, query))
        .slice(0, 60),
    [companies, query],
  );

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          className={cn(
            "flex h-8 w-full items-center gap-2 rounded-md border border-border bg-bg-elevated px-2.5 text-[13px] transition-colors hover:border-border-strong",
            className,
          )}
        >
          {selected ? (
            <>
              <CompanyAvatar name={selected.name} size={18} />
              <span className="truncate">{selected.name}</span>
            </>
          ) : (
            <span className="text-fg-subtle">{placeholder}</span>
          )}
          <ChevronsUpDown className="ml-auto size-3.5 shrink-0 text-fg-subtle" />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          className="z-50 w-[var(--radix-popover-trigger-width)] min-w-64 overflow-hidden rounded-lg border border-border bg-bg-elevated shadow-[var(--shadow-pop)] data-[state=open]:animate-scale-in"
        >
          <Command shouldFilter={false}>
            <div className="flex items-center gap-2 border-b border-border px-2.5">
              <Search className="size-3.5 text-fg-subtle" />
              <Command.Input
                value={query}
                onValueChange={setQuery}
                placeholder="Firma ara…"
                className="h-9 w-full bg-transparent text-[13px] outline-none placeholder:text-fg-subtle"
              />
            </div>
            <Command.List className="max-h-64 overflow-y-auto p-1">
              <Command.Empty className="px-2 py-6 text-center text-[12px] text-fg-muted">
                Firma bulunamadı
              </Command.Empty>
              {allowEmpty && (
                <Command.Item
                  value="__none__"
                  onSelect={() => {
                    onChange(null);
                    setOpen(false);
                  }}
                  className="flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-[13px] text-fg-muted data-[selected=true]:bg-bg-hover"
                >
                  Firma bağlama
                  {value === null && <Check className="ml-auto size-3.5 text-accent" />}
                </Command.Item>
              )}
              {results.map((c) => (
                <Command.Item
                  key={c.id}
                  value={c.id}
                  onSelect={() => {
                    onChange(c.id);
                    setOpen(false);
                  }}
                  className="flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-[13px] data-[selected=true]:bg-bg-hover"
                >
                  <StatusDot status={c.status} />
                  <span className="truncate">{c.name}</span>
                  <span className="ml-auto shrink-0 text-[11px] text-fg-subtle">{c.sector}</span>
                  {value === c.id && <Check className="size-3.5 text-accent" />}
                </Command.Item>
              ))}
            </Command.List>
          </Command>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
