"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus, Search, Target } from "lucide-react";
import { NAV } from "@/lib/nav";
import { CUSTOMER_GOAL } from "@/lib/constants";
import { useCrm } from "@/lib/store";
import { useUi } from "@/lib/ui-store";
import { Button } from "@/components/ui/button";
import { Kbd, Progress } from "@/components/ui/misc";
import { ThemeToggle } from "@/components/layout/theme-provider";
import { cn } from "@/lib/utils";

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2.5 px-2 py-1">
      <span
        className="flex size-7 items-center justify-center rounded-lg text-[13px] font-bold text-white"
        style={{ background: "linear-gradient(140deg, var(--accent) 10%, #b06ef0 100%)" }}
      >
        K
      </span>
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="truncate text-[13px] font-semibold tracking-tight">KİRAMİ CRM</span>
        <span className="truncate text-[11px] text-fg-subtle">Yönetilen BT Hizmetleri</span>
      </span>
    </Link>
  );
}

function GoalCard() {
  const customers = useCrm((s) => s.companies.filter((c) => c.status === "customer").length);
  const hydrated = useCrm((s) => s.hydrated);
  const pct = (customers / CUSTOMER_GOAL) * 100;

  return (
    <div className="rounded-lg border border-border bg-bg-elevated p-2.5">
      <div className="mb-1.5 flex items-center gap-1.5">
        <Target className="size-3.5 text-accent" />
        <span className="text-[11px] font-medium text-fg-muted">İlk 100 müşteri</span>
        <span className="ml-auto text-[12px] font-semibold tabular-nums">
          {hydrated ? customers : "—"}
          <span className="text-fg-subtle">/{CUSTOMER_GOAL}</span>
        </span>
      </div>
      <Progress value={hydrated ? pct : 0} className="h-1" />
    </div>
  );
}

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const setCommandOpen = useUi((s) => s.setCommandOpen);
  const openCompany = useUi((s) => s.openCompany);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <div className="flex h-full flex-col gap-3 p-2.5">
      <Brand />

      <div className="flex gap-1.5">
        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          className="flex h-8 flex-1 items-center gap-2 rounded-md border border-border bg-bg-elevated px-2.5 text-[13px] text-fg-subtle transition-colors hover:border-border-strong hover:text-fg-muted"
        >
          <Search className="size-3.5" />
          <span>Ara…</span>
          <Kbd className="ml-auto">⌘K</Kbd>
        </button>
        <Button
          size="icon"
          variant="primary"
          aria-label="Yeni firma"
          onClick={() => {
            openCompany(null);
            onNavigate?.();
          }}
        >
          <Plus />
        </Button>
      </div>

      <nav className="no-scrollbar -mx-0.5 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-0.5">
        {NAV.map((group) => (
          <div key={group.label} className="flex flex-col gap-0.5">
            <p className="px-2 pb-1 text-[10px] font-semibold tracking-wider text-fg-subtle uppercase">
              {group.label}
            </p>
            {group.items.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={cn(
                    "group relative flex h-8 items-center gap-2.5 rounded-md px-2 text-[13px] transition-colors",
                    active
                      ? "bg-accent-subtle font-medium text-accent"
                      : "text-fg-muted hover:bg-bg-hover hover:text-fg",
                  )}
                >
                  <item.icon className={cn("size-4 shrink-0", active ? "text-accent" : "text-fg-subtle")} />
                  <span className="truncate">{item.label}</span>
                  <Kbd className="ml-auto opacity-0 transition-opacity group-hover:opacity-100">
                    g {item.shortcut}
                  </Kbd>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="flex flex-col gap-2">
        <GoalCard />
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] text-fg-subtle">v1.0 · Ankara</span>
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="hidden w-[236px] shrink-0 border-r border-border bg-bg-subtle lg:block">
      <SidebarNav />
    </aside>
  );
}
