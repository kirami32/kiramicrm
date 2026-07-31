"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/** Standard page frame: a compact header row and a scrolling body. */
export function Page({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex min-h-0 flex-1 flex-col", className)}>{children}</div>;
}

export function PageToolbar({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex shrink-0 flex-wrap items-center gap-2 border-b border-border px-4 py-2.5 sm:px-6",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function PageBody({
  children,
  className,
  padded = true,
}: {
  children: React.ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return (
    <div className={cn("min-h-0 flex-1 overflow-y-auto", padded && "p-4 sm:p-6", className)}>
      {children}
    </div>
  );
}

export function SectionTitle({
  children,
  action,
  className,
}: {
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-2.5 flex items-center justify-between gap-3", className)}>
      <h2 className="text-[12px] font-semibold tracking-wide text-fg-subtle uppercase">
        {children}
      </h2>
      {action}
    </div>
  );
}
