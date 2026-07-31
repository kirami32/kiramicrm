"use client";

import * as React from "react";
import { toDateKey } from "@/lib/utils";

/**
 * The wall clock is an external, mutable source — so it is read through
 * `useSyncExternalStore` rather than called during render. Resolution is one
 * minute, which is all a day-planner needs, and it keeps re-renders rare.
 */
const subscribe = (onChange: () => void) => {
  const id = setInterval(onChange, 30_000);
  return () => clearInterval(id);
};
const getMinute = () => Math.floor(Date.now() / 60_000);
const getServerMinute = () => 0;

export function useClockMinute() {
  return React.useSyncExternalStore(subscribe, getMinute, getServerMinute);
}

const TodayContext = React.createContext<Date | null>(null);

/**
 * Mounted inside the hydrated branch of the app shell, so everything below it
 * gets a real `Date` and never has to null-check the clock.
 */
export function TodayProvider({ children }: { children: React.ReactNode }) {
  const minute = useClockMinute();
  const today = React.useMemo(() => new Date(minute * 60_000), [minute]);
  return <TodayContext.Provider value={today}>{children}</TodayContext.Provider>;
}

export function useToday(): Date {
  const today = React.useContext(TodayContext);
  if (!today) throw new Error("useToday, <TodayProvider> içinde kullanılmalı");
  return today;
}

/** Today as YYYY-MM-DD — the key format plans and due dates are stored in. */
export function useTodayKey(): string {
  const today = useToday();
  return React.useMemo(() => toDateKey(today), [today]);
}

const noopSubscribe = () => () => {};

/** True only after hydration, without a setState-in-effect round trip. */
export function useIsMounted() {
  return React.useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}
