import { EMPTY_SNAPSHOT, type EntityKind, type EntityOf, type Snapshot } from "@/lib/types";
import { RESOURCE_PATH, type DataAdapter } from "./adapter";

/** Talks to the Spring Boot service in `../api` (see its OpenAPI at /swagger-ui.html). */
export class RestAdapter implements DataAdapter {
  readonly kind = "rest" as const;

  constructor(private readonly baseUrl: string) {}

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
      cache: "no-store",
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`${init?.method ?? "GET"} ${path} → ${res.status} ${body}`.trim());
    }
    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  }

  async fetchAll(): Promise<Snapshot> {
    const snapshot = await this.request<Partial<Snapshot>>("/api/snapshot");
    return { ...EMPTY_SNAPSHOT, ...snapshot };
  }

  async put<K extends EntityKind>(kind: K, entity: EntityOf<K>): Promise<EntityOf<K>> {
    return this.request<EntityOf<K>>(`/api/${RESOURCE_PATH[kind]}/${entity.id}`, {
      method: "PUT",
      body: JSON.stringify(entity),
    });
  }

  async putMany<K extends EntityKind>(kind: K, entities: EntityOf<K>[]): Promise<EntityOf<K>[]> {
    return this.request<EntityOf<K>[]>(`/api/${RESOURCE_PATH[kind]}/batch`, {
      method: "PUT",
      body: JSON.stringify(entities),
    });
  }

  async remove(kind: EntityKind, id: string): Promise<void> {
    await this.request<void>(`/api/${RESOURCE_PATH[kind]}/${id}`, { method: "DELETE" });
  }

  async reset(next?: Snapshot): Promise<Snapshot> {
    return this.request<Snapshot>("/api/snapshot/reset", {
      method: "POST",
      body: JSON.stringify(next ?? null),
    });
  }
}
