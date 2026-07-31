"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  Building2,
  CalendarPlus,
  ClipboardPlus,
  CheckSquare,
  RotateCcw,
  Search,
  StickyNote,
} from "lucide-react";
import { ALL_NAV_ITEMS } from "@/lib/nav";
import { useCrm } from "@/lib/store";
import { useUi } from "@/lib/ui-store";
import { StatusDot } from "@/components/shared/status";
import { Kbd } from "@/components/ui/misc";
import { matches } from "@/lib/utils";

const itemClass =
  "flex cursor-default items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] text-fg outline-none data-[selected=true]:bg-bg-hover [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-fg-subtle";

const groupClass =
  "[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-fg-subtle";

export function CommandPalette() {
  const router = useRouter();
  const open = useUi((s) => s.commandOpen);
  const setOpen = useUi((s) => s.setCommandOpen);
  const ui = useUi();
  const companies = useCrm((s) => s.companies);
  const resetDemo = useCrm((s) => s.resetDemo);
  const [query, setQuery] = React.useState("");

  // ⌘K anywhere, plus Linear-style `g` + letter navigation.
  React.useEffect(() => {
    let goMode = false;
    let goTimer: ReturnType<typeof setTimeout>;

    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;

      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(!open);
        return;
      }
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;

      if (goMode) {
        const item = ALL_NAV_ITEMS.find((i) => i.shortcut === e.key.toLowerCase());
        goMode = false;
        if (item) {
          e.preventDefault();
          router.push(item.href);
        }
        return;
      }
      if (e.key.toLowerCase() === "g") {
        goMode = true;
        clearTimeout(goTimer);
        goTimer = setTimeout(() => (goMode = false), 1200);
      }
      if (e.key.toLowerCase() === "c" && !open) {
        e.preventDefault();
        ui.openCompany(null);
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      clearTimeout(goTimer);
    };
  }, [open, setOpen, router, ui]);

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) setQuery("");
  };

  const run = (fn: () => void) => {
    setOpen(false);
    // Let the dialog finish closing before another one opens.
    setTimeout(fn, 10);
  };

  const companyResults = React.useMemo(() => {
    const list = query
      ? companies.filter((c) => matches(`${c.name} ${c.sector} ${c.contactPerson} ${c.address}`, query))
      : companies.slice(0, 5);
    return list.slice(0, 8);
  }, [companies, query]);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] data-[state=open]:animate-fade-in" />
        <DialogPrimitive.Content className="fixed top-[12vh] left-1/2 z-50 w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 overflow-hidden rounded-xl border border-border bg-bg-elevated shadow-[var(--shadow-pop)] data-[state=open]:animate-scale-in">
          <DialogPrimitive.Title className="sr-only">Komut paleti</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">
            Firma ara, sayfalara git veya hızlı işlem yap
          </DialogPrimitive.Description>
          <Command loop>
            <div className="flex items-center gap-2.5 border-b border-border px-3.5">
              <Search className="size-4 text-fg-subtle" />
              <Command.Input
                value={query}
                onValueChange={setQuery}
                placeholder="Firma ara veya bir komut yaz…"
                className="h-11 w-full bg-transparent text-[14px] outline-none placeholder:text-fg-subtle"
              />
              <Kbd>esc</Kbd>
            </div>

            <Command.List className="max-h-[52vh] overflow-y-auto p-1.5">
              <Command.Empty className="px-3 py-8 text-center text-[13px] text-fg-muted">
                Sonuç yok.
              </Command.Empty>

              {companyResults.length > 0 && (
                <Command.Group heading="Firmalar" className={groupClass}>
                  {companyResults.map((c) => (
                    <Command.Item
                      key={c.id}
                      value={`firma ${c.name} ${c.sector} ${c.contactPerson}`}
                      onSelect={() => run(() => ui.openDetail(c.id))}
                      className={itemClass}
                    >
                      <StatusDot status={c.status} />
                      <span className="truncate">{c.name}</span>
                      <span className="ml-auto shrink-0 text-[11px] text-fg-subtle">
                        {c.sector}
                      </span>
                    </Command.Item>
                  ))}
                </Command.Group>
              )}

              <Command.Group heading="Hızlı işlem" className={groupClass}>
                <Command.Item
                  value="yeni firma ekle"
                  onSelect={() => run(() => ui.openCompany(null))}
                  className={itemClass}
                >
                  <Building2 /> Yeni firma ekle
                  <Kbd className="ml-auto">C</Kbd>
                </Command.Item>
                <Command.Item
                  value="ziyaret raporu yaz"
                  onSelect={() => run(() => ui.openVisit({}))}
                  className={itemClass}
                >
                  <ClipboardPlus /> Ziyaret raporu yaz
                </Command.Item>
                <Command.Item
                  value="ziyaret planla takvim"
                  onSelect={() => run(() => ui.openPlan({}))}
                  className={itemClass}
                >
                  <CalendarPlus /> Ziyaret planla
                </Command.Item>
                <Command.Item
                  value="gorev ekle"
                  onSelect={() => run(() => ui.openTask({}))}
                  className={itemClass}
                >
                  <CheckSquare /> Görev ekle
                </Command.Item>
                <Command.Item
                  value="not ekle"
                  onSelect={() => run(() => ui.openNote({}))}
                  className={itemClass}
                >
                  <StickyNote /> Not ekle
                </Command.Item>
              </Command.Group>

              <Command.Group heading="Git" className={groupClass}>
                {ALL_NAV_ITEMS.map((item) => (
                  <Command.Item
                    key={item.href}
                    value={`git ${item.label} ${item.description}`}
                    onSelect={() => run(() => router.push(item.href))}
                    className={itemClass}
                  >
                    <item.icon /> {item.label}
                    <span className="ml-auto flex items-center gap-1">
                      <Kbd>g</Kbd>
                      <Kbd>{item.shortcut}</Kbd>
                    </span>
                  </Command.Item>
                ))}
              </Command.Group>

              <Command.Group heading="Veri" className={groupClass}>
                <Command.Item
                  value="demo verilerini sifirla reset"
                  onSelect={() => run(() => void resetDemo())}
                  className={itemClass}
                >
                  <RotateCcw /> Demo verilerini sıfırla
                </Command.Item>
              </Command.Group>
            </Command.List>
          </Command>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
