import { Pool } from "pg";

let pool: Pool | undefined;

export function getDbPool(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL is not set");
    pool = new Pool({
      connectionString,
      max: 3,
      connectionTimeoutMillis: 8000,
    });
  }
  return pool;
}