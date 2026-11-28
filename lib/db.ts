import { Pool } from "pg";

declare global {
  // eslint-disable-next-line no-var
  var golnaghsPool: Pool | undefined;
}

export const db = global.golnaghsPool ?? new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
  ssl: process.env.PGSSLMODE === "require" ? { rejectUnauthorized: true } : undefined,
});

if (process.env.NODE_ENV !== "production") global.golnaghsPool = db;
