import { Pool } from "pg";

import type { Locale } from "~/lib/i18n";

/**
 * Read-only access to the reflections live pool (Postgres, homelab-pg).
 * The n8n workflow writes validated drafts (status='draft'); a human promotes
 * them to 'live'. This module only ever reads 'live' rows.
 *
 * Connection comes from env (PGHOST/PGPORT/PGDATABASE/PGUSER/PGPASSWORD)
 * injected by the deployment from the `athar-pg` secret. If the DB is not
 * reachable or has no live rows, callers fall back to the static
 * `data/reflections.json` seed.
 */

let pool: Pool | null = null;

function getPool(): Pool | null {
  if (!process.env.PGHOST || !process.env.PGDATABASE) return null;
  if (!pool) {
    pool = new Pool({
      host: process.env.PGHOST,
      port: Number(process.env.PGPORT ?? 5432),
      database: process.env.PGDATABASE,
      user: process.env.PGUSER,
      password: process.env.PGPASSWORD,
      connectionTimeoutMillis: 2500,
      idleTimeoutMillis: 30000,
      max: 5,
    });
  }
  return pool;
}

export type LiveReflection = {
  id: number;
  verse: string;
  /** The table has German, English and Arabic; Polish and Turkish pages show the English text of such a row. */
  field: Record<DbLocale, string>;
  observation: Record<DbLocale, string>;
};
type DbLocale = Exclude<Locale, "pl" | "tr">;

/** All approved ('live') rows. The table is tiny (dozens), so one query is cheaper than clever sampling. */
export async function allLiveReflections(): Promise<LiveReflection[]> {
  const p = getPool();
  if (!p) return [];
  try {
    const { rows } = await p.query(
      `SELECT id, verse, field_de, field_en, field_ar,
              observation_de, observation_en, observation_ar
         FROM reflections
        WHERE status = 'live'
        ORDER BY id`
    );
    return rows.map((r) => ({
      id: Number(r.id),
      verse: r.verse,
      field: { de: r.field_de, en: r.field_en, ar: r.field_ar },
      observation: { de: r.observation_de, en: r.observation_en, ar: r.observation_ar },
    }));
  } catch {
    return [];
  }
}
