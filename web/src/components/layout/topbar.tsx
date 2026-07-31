"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ChevronDown, Menu as MenuIcon, Plus, Search } from "lucide-react";
import { navItemFor } from "@/lib/nav";
import { useUi } from "@/lib/ui-store";
import { Button } from "@/components/ui/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { SidebarNav } from "@/components/layout/sidebar";
import { Kbd } from "@/components/ui/misc";
import { useClockMinute } from "@/lib/today";
import { fmtDate, fmtWeekday } from "@/lib/format";

function MobileNav() {
  const [open, setOpen] = React.useState(false);
  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger asChild>
        <Button variant="ghost" size="icon-sm" className="lg:hidden" aria-label="Menü">
          <MenuIcon />
        </Button>
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/45 data-[state=open]:animate-fade-in lg:hidden" />
        <DialogPrimitive.Content className="fixed inset-y-0 left-0 z-50 w-[260px] border-r border-border bg-bg-subtle data-[state=open]:animate-slide-up lg:hidden">
          <DialogPrimitive.Title className="sr-only">Menü</DialogPrimitive.Title>
          <SidebarNav onNavigate={() => setOpen(false)} />
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export function Topbar() {
  const pathname = usePathname();
  const nav = navItemFor(pathname);
  const ui = useUi();

  // The server has no idea what "today" is for you, so this stays blank until
  // the clock store hands over a real minute on the client.
  const minute = useClockMinute();
  const today = React.useMemo(() => {
    if (!minute) return null;
    const now = new Date(minute * 60_000);
    return `${fmtWeekday(now)}, ${fmtDate(now)}`;
  }, [minute]);

  return (
    <header className="sticky top-0 z-30 flex h-12 shrink-0 items-center gap-2 border-b border-border bg-bg/80 px-3 backdrop-blur-md sm:px-4">
      <MobileNav />

      <div className="flex min-w-0 items-baseline gap-2">
        <h1 className="truncate text-[14px] font-semibold tracking-tight">{nav?.label ?? "KİRAMİ CRM"}</h1>
        <p className="hidden truncate text-[12px] text-fg-subtle md:block">{nav?.description}</p>
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        {today && <span className="hidden text-[12px] text-fg-muted lg:block">{today}</span>}

        <Button
          variant="ghost"
          size="icon-sm"
          className="lg:hidden"
          aria-label="Ara"
          onClick={() => ui.setCommandOpen(true)}
        >
          <Search />
        </Button>

        <Menu>
          <MenuTrigger asChild>
            <Button variant="primary" size="sm">
              <Plus />
              <span className="hidden sm:inline">Ekle</span>
              <ChevronDown className="opacity-70" />
            </Button>
          </MenuTrigger>
          <MenuContent align="end">
            <MenuItem onSelect={() => ui.openCompany(null)}>
              Yeni firma
              <Kbd className="ml-auto">C</Kbd>
            </MenuItem>
            <MenuItem onSelect={() => ui.openVisit({})}>Ziyaret raporu</MenuItem>
            <MenuItem onSelect={() => ui.openPlan({})}>Ziyaret planla</MenuItem>
            <MenuItem onSelect={() => ui.openTask({})}>Görev</MenuItem>
            <MenuItem onSelect={() => ui.openNote({})}>Not</MenuItem>
          </MenuContent>
        </Menu>
      </div>
    </header>
  );
}
