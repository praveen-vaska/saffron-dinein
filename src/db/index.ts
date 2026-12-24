import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { sql } from 'drizzle-orm';
import { drizzle as drizzlePg, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { drizzle as drizzlePglite, type PgliteDatabase } from 'drizzle-orm/pglite';
import { Pool } from 'pg';
import { BOOTSTRAP_STATEMENTS } from './bootstrap.ts';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
  var _pgliteClient: PGlite | undefined;
  var _pgliteDb: PgliteDatabase<typeof schema> | undefined;
  var _dbReadyPromise: Promise<void> | undefined;
}

const connectionString =
  process.env.DATABASE_URL?.trim() || process.env.POSTGRES_URL?.trim() || '';
const useExternalPostgres = Boolean(connectionString || process.env.SQL_HOST?.trim());

export const createPool = () => {
  if (!global._postgresPool) {
    global._postgresPool = connectionString
      ? new Pool({
          connectionString,
          max: 10,
          connectionTimeoutMillis: 15000,
          ssl:
            connectionString.includes('sslmode=disable') ||
            connectionString.includes('localhost') ||
            connectionString.includes('127.0.0.1')
              ? false
              : { rejectUnauthorized: false },
        })
      : new Pool({
          host: process.env.SQL_HOST,
          user: process.env.SQL_USER,
          password: process.env.SQL_PASSWORD,
          database: process.env.SQL_DB_NAME,
          max: 10,
          connectionTimeoutMillis: 15000,
        });

    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

function getEmbeddedDb(): { client: PGlite; db: PgliteDatabase<typeof schema> } {
  if (!global._pgliteClient) {
    // On Vercel serverless, use in-memory PGlite if no external DATABASE_URL is attached
    // to avoid /tmp lockfile issues across cold starts; locally persist to .local-pgdata.
    const dataDir = process.env.VERCEL
      ? undefined
      : process.env.PGLITE_DATA_DIR?.trim() || path.resolve(process.cwd(), '.local-pgdata');
    global._pgliteClient = dataDir ? new PGlite(dataDir) : new PGlite();
    global._pgliteDb = drizzlePglite(global._pgliteClient, { schema });
  }
  return {
    client: global._pgliteClient,
    db: global._pgliteDb!,
  };
}

export const db: NodePgDatabase<typeof schema> = useExternalPostgres
  ? drizzlePg(createPool(), { schema })
  : (getEmbeddedDb().db as unknown as NodePgDatabase<typeof schema>);

export async function ensureDatabaseReady(): Promise<void> {
  if (!global._dbReadyPromise) {
    global._dbReadyPromise = (async () => {
      if (!useExternalPostgres) {
        const { client } = getEmbeddedDb();
        await client.waitReady;
      }

      const check = await db.execute(sql`SELECT to_regclass('public.cuisines') AS reg`);
      const reg = (check.rows?.[0] as { reg?: string | null } | undefined)?.reg;
      if (!reg) {
        for (const stmt of BOOTSTRAP_STATEMENTS) {
          await db.execute(sql.raw(stmt));
        }
        console.log(
          useExternalPostgres
            ? 'PostgreSQL schema initialized.'
            : 'Embedded local PostgreSQL schema initialized.'
        );
      }
    })().catch((err) => {
      global._dbReadyPromise = undefined;
      throw err;
    });
  }

  return global._dbReadyPromise;
}
