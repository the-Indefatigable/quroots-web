import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const connectionString = process.env.DATABASE_URL;

// Guard: during Next.js build (no DATABASE_URL) fall back to a placeholder
// connection string. postgres.js is lazy — no TCP connection is opened until
// the first query — so this cannot hang SSG. Crucially, `db` stays a REAL
// drizzle instance: the Auth.js Drizzle adapter type-checks it at import time
// and a null stub fails the build with "Unsupported database type (object)".
const isBuildTime = !connectionString;

const client = postgres(connectionString ?? 'postgres://build:build@localhost:5432/build', {
  // Each Vercel function instance keeps its own pool, and many instances run at
  // once. A big pool per instance used up Supabase's pooler connections and made
  // pages time out (ECHECKOUTTIMEOUT). A small pool per instance is enough.
  max: isBuildTime ? 1 : 3,
  // Finish one query before sending the next on the same connection. By default the
  // driver sends queries early when every connection is busy, and Supabase's pooler can
  // then drop the second one: the page waits until the 300 second limit, and the
  // connection's leftover state fails somebody else's query later ("canceling statement
  // due to statement timeout"). 0 turns that off; 1 would still send one query early.
  // (Spread because the driver's types leave this option out.)
  ...{ max_pipeline: 0 },
  idle_timeout: 30,
  connect_timeout: 10,
  max_lifetime: 60 * 10,
  prepare: false,
  connection: {
    application_name: 'quroots',
  },
});

// Warm up the connection at runtime only — fire-and-forget with hard 5s cap
if (!isBuildTime) {
  const warmup = client`SELECT 1`;
  const timeout = new Promise<void>((_, reject) =>
    setTimeout(() => reject(new Error('warmup timeout')), 5000)
  );
  Promise.race([warmup, timeout]).catch(() => {});
}

const baseDb = drizzle(client, { schema });

// Transient error detection for retry logic
const TRANSIENT_CODES = ['ECONNRESET', 'ECONNREFUSED', 'ETIMEDOUT', 'CONNECT_TIMEOUT', 'CONNECTION_CLOSED', 'ENETUNREACH'];

function isTransient(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const msg = err.message || '';
  const code = (err as { code?: string }).code || '';
  return TRANSIENT_CODES.some((c) => code.includes(c) || msg.includes(c));
}

export const db = baseDb;

// Export a helper for server components that wraps any async DB call with retry
export async function dbQuery<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  if (isBuildTime) throw new Error('[DB] dbQuery called at build time — mark the page as force-dynamic');
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (!isTransient(err) || attempt === retries) throw err;
      console.warn(`[DB] Retry ${attempt + 1}/${retries} after transient error`);
      await new Promise((r) => setTimeout(r, (attempt + 1) * 1000));
    }
  }
  throw new Error('Unreachable');
}
