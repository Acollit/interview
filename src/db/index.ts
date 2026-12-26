import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema";

type Database = PostgresJsDatabase<typeof schema>;

const globalForDb = globalThis as unknown as {
  __interviewSql?: ReturnType<typeof postgres>;
  __interviewDb?: Database;
};

function connectionString(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not configured");
  }
  return url;
}

/**
 * Lazy singleton: importing this module never requires a database connection,
 * which keeps `next build` and unit tests working without a running Postgres.
 */
export function getDb(): Database {
  if (!globalForDb.__interviewDb) {
    const sql = postgres(connectionString(), {
      max: process.env.NODE_ENV === "production" ? 5 : 10,
      idle_timeout: 20,
      connect_timeout: 10,
      prepare: false,
    });
    globalForDb.__interviewSql = sql;
    globalForDb.__interviewDb = drizzle(sql, { schema });
  }
  return globalForDb.__interviewDb;
}

export function getSql(): ReturnType<typeof postgres> {
  getDb();
  return globalForDb.__interviewSql as ReturnType<typeof postgres>;
}

export async function closeDb(): Promise<void> {
  if (globalForDb.__interviewSql) {
    await globalForDb.__interviewSql.end({ timeout: 5 });
    globalForDb.__interviewSql = undefined;
    globalForDb.__interviewDb = undefined;
  }
}
