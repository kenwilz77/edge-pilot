// Server-side database helpers for Edge Pilot
// Wraps team-db CLI calls for use in createServerFn handlers

import { execSync } from "node:child_process";

/**
 * Execute a SQL statement via team-db and parse the JSON result.
 * team-db syncs to Turso automatically on every call.
 */
export function db(sql: string): unknown[] {
  const result = execSync(`team-db ${JSON.stringify(sql)}`, {
    encoding: "utf-8",
    timeout: 30_000,
  });
  return JSON.parse(result) as unknown[];
}

/**
 * Execute a write statement (INSERT, UPDATE, DELETE, CREATE).
 * Returns the parsed result (typically [] for success).
 */
export function dbExec(sql: string): void {
  db(sql);
}

/**
 * Get a single row by query, or null if not found.
 */
export function dbOne<T>(sql: string): T | null {
  const rows = db(sql) as T[];
  return rows.length > 0 ? rows[0] : null;
}

/**
 * Insert a row and return the generated ID.
 * The table must have an `id` column with a DEFAULT.
 */
export function dbInsert(table: string, data: Record<string, string | number | null>): string {
  const keys = Object.keys(data);
  const values = keys.map((k) => {
    const v = data[k];
    if (v === null || v === undefined) return "NULL";
    if (typeof v === "number") return String(v);
    return `'${v.replace(/'/g, "''")}'`;
  });
  const sql = `INSERT INTO ${table} (${keys.join(", ")}) VALUES (${values.join(", ")}) RETURNING id`;
  const rows = db(sql) as { id: string }[];
  return rows[0]?.id ?? "";
}