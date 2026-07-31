"use client";

import * as React from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export const Menu = DropdownMenu.Root;
export const MenuTrigger = DropdownMenu.Trigger;

const panel =
  "z-50 min-w-44 overflow-hidden rounded-lg border border-border bg-bg-elevated p-1 shadow-[var(--shadow-pop)] data-[state=open]:animate-scale-in";

const item =
  "flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-[13px] text-fg outline-none select-none data-[highlighted]:bg-bg-hover data-[disabled]:pointer-events-none data-[disabled]:opacity-45 [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-fg-subtle";

export function MenuContent({
  className,
  sideOffset = 6,
  ...props
}: React.ComponentProps<typeof DropdownMenu.Content>) {
  return (
    <DropdownMenu.Portal>
      <DropdownMenu.Content sideOffset={sideOffset} className={cn(panel, className)} {...props} />
    </DropdownMenu.Portal>
  );
}

export function MenuItem({
  className,
  danger,
  ...props
}: React.ComponentProps<typeof DropdownMenu.Item> & { danger?: boolean }) {
  return (
    <DropdownMenu.Item
      className={cn(item, danger && "text-danger [&_svg]:text-danger", className)}
      {...props}
    />
  );
}

export function MenuCheckItem({
  className,
  children,
  checked,
  ...props
}: React.ComponentProps<typeof DropdownMenu.CheckboxItem>) {
  return (
    <DropdownMenu.CheckboxItem checked={checked} className={cn(item, "pl-2", className)} {...props}>
      <span className="flex size-3.5 items-center justify-center">
        {checked && <Check className="size-3.5 !text-accent" />}
      </span>
      {children}
    </DropdownMenu.CheckboxItem>
  );
}

export function MenuLabel({ className, ...props }: React.ComponentProps<typeof DropdownMenu.Label>) {
  return (
    <DropdownMenu.Label
      className={cn("px-2 pt-1.5 pb-1 text-[11px] font-medium tracking-wide text-fg-subtle uppercase", className)}
      {...props}
    />
  );
}

export function MenuSeparator({ className }: { className?: string }) {
  return <DropdownMenu.Separator className={cn("-mx-1 my-1 h-px bg-border", className)} />;
}

export function MenuShortcut({ children }: { children: React.ReactNode }) {
  return <span className="ml-auto text-[11px] tracking-widest text-fg-subtle">{children}</span>;
}
