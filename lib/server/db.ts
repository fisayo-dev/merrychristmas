import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { Pool } from "pg";
import * as schema from "./schema";

export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;

const store = globalThis as { lettersDb?: Database };

/** Connects on first use, so builds don't need a database. */
export function getDb(): Database {
  if (!store.lettersDb) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL is not set");
    const pool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 5_000,
      connectionTimeoutMillis: 10_000,
    });
    // Neon closes idle connections; without a listener that crashes Node.
    pool.on("error", (error) => console.error("Idle database connection", error.message));
    store.lettersDb = drizzle(pool, { schema });
  }
  return store.lettersDb;
}
