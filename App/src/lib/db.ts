const rawDatabaseUrl =
  typeof process !== "undefined" ? process.env.DATABASE_URL : undefined;
const databaseUrl = rawDatabaseUrl?.trim() || undefined;

/**
 * Minimal shared SQL surface. The tagged-template and `.query()` forms both
 * resolve to an array of row objects:
 *
 *   const sql = await getSql();
 *   const rows = await sql`select * from todos where id = ${id}`; // parameterized
 *   const rows2 = await sql.query("select * from todos where id = $1", [id]);
 */
export interface Sql {
  <T = Record<string, unknown>>(
    strings: TemplateStringsArray,
    ...values: unknown[]
  ): Promise<T[]>;
  query<T = Record<string, unknown>>(
    text: string,
    params?: unknown[],
  ): Promise<T[]>;
}

/**
 * Init state lives on globalThis as promises: dev HMR creates new instances of
 * this module, and two instances racing module-level state would open a second
 * pool. A failed init clears its slot so the next call retries.
 */
const globalRef = globalThis as typeof globalThis & {
  __pgSqlPromise__?: Promise<Sql>;
  __pgPool__?: import("pg").Pool;
};

/**
 * Normalize driver values to JSON-safe shapes:
 *   int8/bigint (incl. count(*)) -> number (past 2^53 loses precision — cast
 *                                   `::text` if you ever need huge integers)
 *   date                         -> 'YYYY-MM-DD' string
 *   interval                     -> Postgres interval text
 */
const OID_INT8 = 20;
const OID_DATE = 1082;
const OID_INTERVAL = 1186;
const identity = (v: string) => v;

type Run = <T>(text: string, params: unknown[]) => Promise<T[]>;

/** Wrap a query runner in the tagged-template + `.query()` `Sql` surface. */
function toSql(run: Run): Sql {
  const sql = (async <T = Record<string, unknown>>(
    strings: TemplateStringsArray,
    ...values: unknown[]
  ): Promise<T[]> => {
    // Rebuild with $1, $2, … placeholders so values stay parameterized.
    let text = strings[0];
    for (let i = 0; i < values.length; i += 1) text += `$${i + 1}${strings[i + 1]}`;
    return run<T>(text, values);
  }) as unknown as Sql;
  sql.query = <T = Record<string, unknown>>(text: string, params: unknown[] = []) =>
    run<T>(text, params);
  return sql;
}

function createNeonSql(): Promise<Sql> {
  globalRef.__pgSqlPromise__ ??= getNeonPool()
    .then((pool) =>
      toSql(async <T>(text: string, params: unknown[]) => {
        const res = await pool.query(text, params);
        return res.rows as T[];
      }),
    )
    .catch((err) => {
      globalRef.__pgSqlPromise__ = undefined;
      throw err;
    });
  return globalRef.__pgSqlPromise__;
}

async function getNeonPool(): Promise<import("pg").Pool> {
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required; local database fallback is disabled.");
  }
  if (globalRef.__pgPool__) return globalRef.__pgPool__;
  const { Pool, types } = await import("pg");
  types.setTypeParser(OID_INT8, Number);
  types.setTypeParser(OID_DATE, identity);
  types.setTypeParser(OID_INTERVAL, identity);
  const pool = new Pool({
    connectionString: databaseUrl,
    max: 5,
    connectionTimeoutMillis: 8_000,
  });
  globalRef.__pgPool__ = pool;
  return pool;
}

let sqlPromise: Promise<Sql> | null = null;

async function createSql(): Promise<Sql> {
  if (typeof window !== "undefined") {
    throw new Error(
      "@/lib/db is server-only — call getSql() from a createServerFn handler " +
        "or a server route loader, never from client code.",
    );
  }
  return createNeonSql();
}

/**
 * Get the shared, **server-only** SQL client. Requires the shared PostgreSQL
 * database and memoizes the pool-backed query interface.
 *
 * Apply schema changes with `npm run db:migrate` before starting the app.
 */
export function getSql(): Promise<Sql> {
  sqlPromise ??= createSql().catch((err) => {
    sqlPromise = null; // don't memoize failures — let the next call retry
    throw err;
  });
  return sqlPromise;
}

let txChain: Promise<unknown> = Promise.resolve();

/**
 * Run queries on one connection inside a transaction. Serialized in-process so
 * requests cannot interleave a read-modify-write. Callers may also take a
 * transaction-scoped advisory lock inside the callback.
 */
export function withDbTransaction<T>(fn: (sql: Sql) => Promise<T>): Promise<T> {
  const run = txChain.then(() => executeTx(fn));
  txChain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

async function executeTx<T>(fn: (sql: Sql) => Promise<T>): Promise<T> {
  const pool = await getNeonPool();
  const client = await pool.connect();
  try {
    await client.query("begin");
    const sql = toSql(async <R>(text: string, params: unknown[]) => {
      const result = await client.query(text, params);
      return result.rows as R[];
    });
    const value = await fn(sql);
    await client.query("commit");
    return value;
  } catch (error) {
    try {
      await client.query("rollback");
    } catch {
      /* the connection may already be aborted */
    }
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Verify the shared PostgreSQL database before the dev server accepts traffic.
 */
export async function ensureDbReady(): Promise<void> {
  const sql = await getSql();
  await sql.query("SELECT 1");
}
