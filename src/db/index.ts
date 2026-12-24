import path from 'node:path';
import { sql } from 'drizzle-orm';
import { drizzle as drizzlePg, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { BOOTSTRAP_STATEMENTS } from './bootstrap.ts';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
  var _activeDb: NodePgDatabase<typeof schema> | undefined;
  var _pgliteClient: { waitReady: Promise<void> } | undefined;
  var _dbReadyPromise: Promise<void> | undefined;
}

const connectionString =
  process.env.DATABASE_URL?.trim() ||
  process.env.POSTGRES_URL?.trim() ||
  process.env.POSTGRES_URL_NON_POOLING?.trim() ||
  '';

export const hasExternalPostgresConfig = Boolean(
  connectionString || process.env.SQL_HOST?.trim()
);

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

function getOrCreateDb(): NodePgDatabase<typeof schema> {
  if (global._activeDb) {
    return global._activeDb;
  }

  if (hasExternalPostgresConfig) {
    global._activeDb = drizzlePg(createPool(), { schema });
    return global._activeDb;
  }

  throw new Error(
    'Database is not initialized yet. Ensure ensureDatabaseReady() completes before querying.'
  );
}

export const db: NodePgDatabase<typeof schema> = new Proxy(
  {} as NodePgDatabase<typeof schema>,
  {
    get(_target, prop, receiver) {
      const instance = getOrCreateDb();
      const value = Reflect.get(instance, prop, receiver);
      return typeof value === 'function' ? value.bind(instance) : value;
    },
  }
);

export async function ensureDatabaseReady(): Promise<void> {
  if (!global._dbReadyPromise) {
    global._dbReadyPromise = (async () => {
      if (hasExternalPostgresConfig) {
        getOrCreateDb();
      } else {
        if (process.env.VERCEL) {
          throw new Error(
            'DATABASE_URL is not configured in Vercel Environment Variables. Add a PostgreSQL connection string (e.g. Neon or Supabase) and redeploy.'
          );
        }

        const pglitePkg = '@electric-sql/pglite';
        const drizzlePglitePkg = 'drizzle-orm/pglite';
        const [{ PGlite }, { drizzle: drizzlePglite }] = await Promise.all([
          import(pglitePkg),
          import(drizzlePglitePkg),
        ]);

        const dataDir =
          process.env.PGLITE_DATA_DIR?.trim() || path.resolve(process.cwd(), '.local-pgdata');
        const client = new PGlite(dataDir);
        await client.waitReady;
        global._pgliteClient = client;
        global._activeDb = drizzlePglite(client, { schema }) as unknown as NodePgDatabase<
          typeof schema
        >;
      }

      const active = getOrCreateDb();
      const check = await active.execute(sql`SELECT to_regclass('public.cuisines') AS reg`);
      const reg = (check.rows?.[0] as { reg?: string | null } | undefined)?.reg;
      if (!reg) {
        for (const stmt of BOOTSTRAP_STATEMENTS) {
          await active.execute(sql.raw(stmt));
        }
        console.log(
          hasExternalPostgresConfig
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
