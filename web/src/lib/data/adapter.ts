import type { EntityKind, EntityOf, Snapshot } from "@/lib/types";

/**
 * The single seam between the UI and where data actually lives.
 *
 * Two implementations ship with the app:
 *  - `LocalAdapter`  — browser storage, zero setup, what the demo runs on
 *  - `RestAdapter`   — the Spring Boot service in `../api`
 *
 * Which one is used is decided once, in `./index.ts`, from
 * `NEXT_PUBLIC_API_BASE`. Nothing else in the app knows the difference.
 */
export interface DataAdapter {
  readonly kind: "local" | "rest";
  fetchAll(): Promise<Snapshot>;
  put<K extends EntityKind>(kind: K, entity: EntityOf<K>): Promise<EntityOf<K>>;
  putMany<K extends EntityKind>(kind: K, entities: EntityOf<K>[]): Promise<EntityOf<K>[]>;
  remove(kind: EntityKind, id: string): Promise<void>;
  reset(next?: Snapshot): Promise<Snapshot>;
}

/** REST resource path per entity kind. Mirrors the Java controllers. */
export const RESOURCE_PATH: Record<EntityKind, string> = {
  companies: "companies",
  visits: "visits",
  plans: "plans",
  tasks: "tasks",
  notes: "notes",
  activities: "activities",
};
