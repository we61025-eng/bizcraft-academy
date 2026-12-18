import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const globalForDb = globalThis as unknown as {
  pgClient: ReturnType<typeof postgres> | undefined;
};

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

export function getDb() {
  if (!isDatabaseConfigured()) {
    throw new Error('DATABASE_URL is not configured');
  }
  const client =
    globalForDb.pgClient ??
    postgres(process.env.DATABASE_URL!, {
      prepare: false,
      max: 10,
    });
  if (process.env.NODE_ENV !== 'production') {
    globalForDb.pgClient = client;
  }
  return drizzle(client, { schema });
}
