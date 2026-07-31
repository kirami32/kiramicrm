"use client";

import * as React from "react";
import { ThemeProvider as NextThemes, useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { Button } from "@/components/ui/button";
import { useIsMounted } from "@/lib/today";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemes attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      {children}
    </NextThemes>
  );
}

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  // The stored theme is unknown until hydration; show the neutral icon until then.
  const mounted = useIsMounted();

  const Icon = !mounted ? Monitor : theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;

  return (
    <Menu>
      <MenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label="Tema">
          <Icon />
        </Button>
      </MenuTrigger>
      <MenuContent align="end">
        <MenuItem onSelect={() => setTheme("light")}>
          <Sun /> Açık
        </MenuItem>
        <MenuItem onSelect={() => setTheme("dark")}>
          <Moon /> Koyu
        </MenuItem>
        <MenuItem onSelect={() => setTheme("system")}>
          <Monitor /> Sistem
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
