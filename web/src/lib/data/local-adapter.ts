import { EMPTY_SNAPSHOT, type EntityKind, type EntityOf, type Snapshot } from "@/lib/types";
import type { DataAdapter } from "./adapter";
import { buildSeed } from "./seed";

const STORAGE_KEY = "kiramicrm.snapshot.v1";

function read(): Snapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Snapshot>;
    return { ...EMPTY_SNAPSHOT, ...parsed };
  } catch {
    return null;
  }
}

function write(snapshot: Snapshot) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Storage full or blocked (private mode). The in-memory store still works
    // for this session; there is nothing useful to tell the user here.
  }
}

/**
 * Browser-only persistence. Everything is held in one JSON blob — the dataset
 * for a single salesperson chasing 100 customers is measured in kilobytes, so
 * indexed storage would be complexity without payoff.
 */
export class LocalAdapter implements DataAdapter {
  readonly kind = "local" as const;
  private cache: Snapshot = EMPTY_SNAPSHOT;

  async fetchAll(): Promise<Snapshot> {
    const stored = read();
    this.cache = stored ?? buildSeed();
    if (!stored) write(this.cache);
    return this.cache;
  }

  async put<K extends EntityKind>(kind: K, entity: EntityOf<K>): Promise<EntityOf<K>> {
    const list = this.cache[kind] as EntityOf<K>[];
    const idx = list.findIndex((e) => e.id === entity.id);
    const next = idx >= 0 ? list.with(idx, entity) : [...list, entity];
    this.cache = { ...this.cache, [kind]: next };
    write(this.cache);
    return entity;
  }

  async putMany<K extends EntityKind>(kind: K, entities: EntityOf<K>[]): Promise<EntityOf<K>[]> {
    const byId = new Map(entities.map((e) => [e.id, e]));
    const list = this.cache[kind] as EntityOf<K>[];
    const merged = list.map((e) => byId.get(e.id) ?? e);
    const existing = new Set(list.map((e) => e.id));
    const added = entities.filter((e) => !existing.has(e.id));
    this.cache = { ...this.cache, [kind]: [...merged, ...added] };
    write(this.cache);
    return entities;
  }

  async remove(kind: EntityKind, id: string): Promise<void> {
    const list = this.cache[kind] as { id: string }[];
    this.cache = { ...this.cache, [kind]: list.filter((e) => e.id !== id) };
    write(this.cache);
  }

  async reset(next?: Snapshot): Promise<Snapshot> {
    this.cache = next ?? buildSeed();
    write(this.cache);
    return this.cache;
  }
}
