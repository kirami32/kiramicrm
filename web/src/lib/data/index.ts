import type { DataAdapter } from "./adapter";
import { LocalAdapter } from "./local-adapter";
import { RestAdapter } from "./rest-adapter";

let instance: DataAdapter | null = null;

/**
 * Set `NEXT_PUBLIC_API_BASE` (e.g. http://localhost:8080) to run against the
 * Java backend. Leave it unset and the app persists in the browser — which is
 * what the deployed demo does.
 */
export function getAdapter(): DataAdapter {
  if (instance) return instance;
  const base = process.env.NEXT_PUBLIC_API_BASE?.replace(/\/$/, "");
  instance = base ? new RestAdapter(base) : new LocalAdapter();
  return instance;
}

export type { DataAdapter };
