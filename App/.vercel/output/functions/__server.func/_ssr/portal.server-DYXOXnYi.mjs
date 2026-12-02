import { createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { a as getCookie, i as deleteCookie, o as setCookie } from "./ssr.mjs";
import { S as validateForm, c as capabilities, d as fullName, f as homeFor, h as parseRolePermissions, i as abteilungOf, l as defaultRolePermissions, o as canCreateAntrag, s as canView, u as freshState } from "./domain-DfT7M38A.mjs";
// node_modules/.nitro/vite/services/ssr/assets/portal.server-DYXOXnYi.js
var _0002_unterricht_default = "create table if not exists rollen (\n  id text primary key,\n  bezeichnung text not null,\n  beschreibung text not null,\n  system_role text\n);\n\ncreate table if not exists benutzer (\n  id text primary key,\n  benutzername text not null unique,\n  passwort_hash text not null,\n  demo_passwort text,\n  vorname text not null,\n  nachname text not null,\n  email text not null,\n  rolle_id text not null references rollen (id),\n  abteilung_id text\n);\n\ncreate table if not exists antraege (\n  id text primary key,\n  nummer text not null unique,\n  ersteller_id text not null,\n  ersteller_name text not null,\n  abteilung_id text not null,\n  anlass text not null,\n  titel text not null,\n  beschreibung text not null,\n  klasse text not null,\n  datum text not null,\n  raum text not null,\n  stunden text not null,\n  partner text not null,\n  k_feld boolean not null default false,\n  al_kenntnis boolean not null default true,\n  status text not null,\n  erstellt_am text not null,\n  aktualisiert_am text not null\n);\n\ncreate table if not exists log_eintraege (\n  id text primary key,\n  zeitpunkt text not null,\n  aktion text not null,\n  benutzer_id text not null,\n  benutzer_name text not null,\n  details text not null,\n  antrag_id text,\n  antrag_nummer text\n);\n\ncreate table if not exists nachrichten (\n  id text primary key,\n  empfaenger_id text not null,\n  titel text not null,\n  text text not null,\n  gelesen boolean not null default false,\n  erstellt_am text not null,\n  antrag_id text\n);\n\ncreate table if not exists portal_meta (\n  id integer primary key,\n  seq integer not null\n);\n\ncreate table if not exists datenbank_profil (\n  id integer primary key,\n  bezeichnung text not null default '',\n  notiz text not null default ''\n);\n\ninsert into datenbank_profil (id, bezeichnung, notiz)\nvalues (1, '', '')\non conflict (id) do nothing;\n";
var _0003_rollen_berechtigungen_default = "alter table rollen\r\n  add column if not exists permissions jsonb;\r\n";
/**
* Migration bookkeeping shared by the two appliers — `scripts/migrate.mjs`
* (deploy, `readdir`) and `src/lib/db.ts` (PGLite preview, `import.meta.glob`).
*
* Applied files are keyed by BASENAME, so the same file applies once no matter
* which directory it is globbed from. That is what makes the auth schema safe to
* copy from `migrations/auth/` into `migrations/` when an app turns sign-in on:
* a database that already has `0001_auth.sql` will not re-run it.
*
* Neither applier descends into subdirectories, so `migrations/auth/*.sql` is
* out of scope for both until it is copied up.
*/
/**
* The `_migrations` key for a migration path (or bare filename).
* @param {string} path
* @returns {string}
*/
function migrationName(path) {
	return path.split("/").pop() ?? path;
}
/**
* @param {string} path
* @returns {boolean}
*/
function isMigrationFile(path) {
	return path.endsWith(".sql");
}
/**
* Migrations in `paths` that are not yet in `applied`, in apply order.
* Non-`.sql` entries (a `readdir` also yields `migrations/auth/`) are dropped.
* @param {Iterable<string>} paths
* @param {Iterable<string>} applied
* @returns {Array<{ name: string, path: string }>}
*/
function pendingMigrations(paths, applied) {
	const done = new Set(applied);
	return [...paths].filter(isMigrationFile).map((path) => ({
		name: migrationName(path),
		path
	})).sort((a, b) => a.name.localeCompare(b.name)).filter(({ name }) => !done.has(name));
}
var rawDatabaseUrl = typeof process !== "undefined" ? process.env.DATABASE_URL : void 0;
var databaseUrl = rawDatabaseUrl && rawDatabaseUrl.trim() ? rawDatabaseUrl : void 0;
/**
* Active backend: real **Neon** when `DATABASE_URL` is set (deployed / configured
* sandbox), otherwise a local embedded **PGLite** (Postgres compiled to WASM) so
* the app has a working database even with nothing configured — the live preview
* included. Swap in Neon later by just setting `DATABASE_URL`; no code changes.
*/
var dbSource = databaseUrl ? "neon" : "pglite";
/**
* Init state lives on globalThis as promises: dev HMR creates new instances of
* this module, and two instances racing module-level state would open a second
* pool or run two concurrent PGLite migration passes (whose duplicate
* `_migrations` insert rejects — and would get memoized, poisoning every later
* `getSql()`). A failed init clears its slot so the next call retries.
*/
var globalRef = globalThis;
/**
* Result-type parity: Postgres sends every value as text plus a type OID — the
* JS value is the DRIVER's parsing choice, and pg and PGLite disagree (pg:
* int8 -> string, date -> local-midnight Date; PGLite: int8 -> BigInt, which
* JSON.stringify rejects, date -> UTC Date). Normalize both so preview and
* production return identical, JSON-safe shapes:
*   int8/bigint (incl. count(*)) -> number (past 2^53 loses precision — cast
*                                   `::text` if you ever need huge integers)
*   date                         -> 'YYYY-MM-DD' string
*   interval                     -> Postgres interval text
* numeric already comes back as a string on both (arbitrary precision).
*/
var OID_INT8 = 20;
var OID_DATE = 1082;
var OID_INTERVAL = 1186;
var identity = (v) => v;
/** Wrap a query runner in the tagged-template + `.query()` `Sql` surface. */
function toSql(run) {
	const sql = (async (strings, ...values) => {
		let text = strings[0];
		for (let i = 0; i < values.length; i += 1) text += `$${i + 1}${strings[i + 1]}`;
		return run(text, values);
	});
	sql.query = (text, params = []) => run(text, params);
	return sql;
}
function createNeonSql() {
	globalRef.__pgSqlPromise__ ??= getNeonPool().then((pool) => toSql(async (text, params) => {
		return (await pool.query(text, params)).rows;
	})).catch((err) => {
		globalRef.__pgSqlPromise__ = void 0;
		throw err;
	});
	return globalRef.__pgSqlPromise__;
}
async function getNeonPool() {
	if (globalRef.__pgPool__) return globalRef.__pgPool__;
	const { Pool, types } = await import("../_libs/pg.mjs");
	types.setTypeParser(OID_INT8, Number);
	types.setTypeParser(OID_DATE, identity);
	types.setTypeParser(OID_INTERVAL, identity);
	const pool = new Pool({
		connectionString: databaseUrl,
		max: 5
	});
	globalRef.__pgPool__ = pool;
	return pool;
}
async function createPgliteSql() {
	globalRef.__pgliteInstance__ ??= (async () => {
		const { PGlite } = await import("../_libs/electric-sql__pglite.mjs").then((n) => n.t);
		const pg = new PGlite({ parsers: {
			[OID_INT8]: Number,
			[OID_DATE]: identity,
			[OID_INTERVAL]: identity
		} });
		await pg.waitReady;
		await pg.exec("create table if not exists _migrations (name text primary key, applied_at timestamptz not null default now())");
		return pg;
	})().catch((err) => {
		globalRef.__pgliteInstance__ = void 0;
		throw err;
	});
	const pg = await globalRef.__pgliteInstance__;
	const migrate = async () => {
		const migrations = /* #__PURE__ */ Object.assign({
			"/migrations/0002_unterricht.sql": _0002_unterricht_default,
			"/migrations/0003_rollen_berechtigungen.sql": _0003_rollen_berechtigungen_default
		});
		const done = (await pg.query("select name from _migrations")).rows.map((r) => r.name);
		for (const { name, path } of pendingMigrations(Object.keys(migrations), done)) await pg.transaction(async (tx) => {
			await tx.exec(migrations[path]);
			await tx.query("insert into _migrations (name) values ($1)", [name]);
		});
	};
	const pass = (globalRef.__pgliteMigrateChain__ ?? Promise.resolve()).catch(() => void 0).then(migrate);
	globalRef.__pgliteMigrateChain__ = pass;
	await pass;
	return toSql(async (text, params) => {
		return (await pg.query(text, params)).rows;
	});
}
var sqlPromise = null;
async function createSql() {
	if (typeof window !== "undefined") throw new Error("@/lib/db is server-only — call getSql() from a createServerFn handler or a server route loader, never from client code.");
	return dbSource === "neon" ? createNeonSql() : createPgliteSql();
}
/**
* Get the shared, **server-only** SQL client. Neon when `DATABASE_URL` is set,
* otherwise the local PGLite fallback. Memoized — safe to call per request.
*
* Schema comes from `migrations/*.sql`, auto-applied before the first query on
* both backends — define tables there, never inline in server functions.
*/
function getSql() {
	sqlPromise ??= createSql().catch((err) => {
		sqlPromise = null;
		throw err;
	});
	return sqlPromise;
}
var txChain = Promise.resolve();
/**
* Run queries on one connection inside a transaction. Serialized in-process so
* preview requests cannot interleave a read-modify-write. Neon also takes a
* transaction-scoped advisory lock inside the callback when the caller asks.
*/
function withDbTransaction(fn) {
	const run = txChain.then(() => executeTx(fn));
	txChain = run.then(() => void 0, () => void 0);
	return run;
}
async function executeTx(fn) {
	if (dbSource === "pglite") return (await getPglite()).transaction(async (tx) => {
		return fn(toSql(async (text, params) => {
			return (await tx.query(text, params)).rows;
		}));
	});
	const client = await (await getNeonPool()).connect();
	try {
		await client.query("begin");
		const value = await fn(toSql(async (text, params) => {
			return (await client.query(text, params)).rows;
		}));
		await client.query("commit");
		return value;
	} catch (error) {
		try {
			await client.query("rollback");
		} catch {}
		throw error;
	} finally {
		client.release();
	}
}
/**
* The shared PGLite instance (preview only), with `migrations/*.sql` applied.
* Lets Better Auth persist to the SAME embedded DB as app data in preview (via a
* Kysely dialect). Throws when `DATABASE_URL` is set (that path uses Neon).
*/
async function getPglite() {
	if (dbSource !== "pglite") throw new Error("getPglite() is only available on the PGLite fallback (no DATABASE_URL)");
	await getSql();
	const pg = await globalRef.__pgliteInstance__;
	if (!pg) throw new Error("PGLite instance failed to initialize");
	return pg;
}
/**
* Finish DB bootstrap before the server handles traffic.
*
* - **PGLite** (preview / no `DATABASE_URL`): open the in-memory DB and apply
*   `migrations/*.sql`. Idempotent — concurrent callers share one promise.
* - **Neon**: no-op (pool is created lazily on first query).
*
* Vite `configureServer` awaits this at dev startup; production imports of this
* module kick it off immediately (see bottom of file).
*/
function ensureDbReady() {
	if (dbSource !== "pglite") return Promise.resolve();
	return getSql().then(() => void 0);
}
var globalBoot = globalThis;
if (typeof window === "undefined" && dbSource === "pglite") globalBoot.__pgBootstrapPromise__ ??= ensureDbReady().catch((err) => {
	globalBoot.__pgBootstrapPromise__ = void 0;
	console.error("[db] PGLite bootstrap failed:", err);
	throw err;
});
var ok = () => ({ ok: true });
var err = (error) => ({
	ok: false,
	error
});
function done(state, result) {
	return {
		state,
		result
	};
}
function nid(prefix) {
	return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}
function nowIso() {
	return (/* @__PURE__ */ new Date()).toISOString();
}
function detail(base, bemerkung) {
	const note = bemerkung.trim();
	return note ? `${base} Bemerkung: ${note}` : base;
}
function actorOf(s) {
	if (!s.sessionUserId) return null;
	const user = s.users.find((item) => item.id === s.sessionUserId);
	if (!user) return null;
	const role = s.roles.find((item) => item.id === user.rolleId);
	if (!role) return null;
	return {
		user,
		role
	};
}
function byRole(s, sys, abteilungId) {
	return s.users.filter((user) => {
		const role = s.roles.find((item) => item.id === user.rolleId);
		if (!role || role.systemRole !== sys) return false;
		if (abteilungId && user.abteilungId !== abteilungId) return false;
		return true;
	});
}
function makeLog(user, aktion, details, antrag) {
	return {
		id: nid("l"),
		zeitpunkt: nowIso(),
		aktion,
		benutzerId: user.id,
		benutzerName: fullName(user),
		details,
		antragId: antrag?.id ?? null,
		antragNummer: antrag?.nummer ?? null
	};
}
function makeNotes(users, titel, text, antragId) {
	const erstelltAm = nowIso();
	return users.map((user) => ({
		id: nid("m"),
		empfaengerId: user.id,
		titel,
		text,
		gelesen: false,
		erstelltAm,
		antragId
	}));
}
function recordLogin(state, user) {
	const entry = makeLog(user, "Anmeldung", `${fullName(user)} hat sich angemeldet.`);
	return {
		...state,
		logs: [entry, ...state.logs]
	};
}
function saveUser$1(s, input, id) {
	const ctx = actorOf(s);
	if (!ctx || ctx.role.systemRole !== "admin") return done(s, err("Nur die Administration darf Benutzer speichern."));
	const benutzername = input.benutzername.trim().toLowerCase();
	const vorname = input.vorname.trim();
	const nachname = input.nachname.trim();
	const email = input.email.trim();
	if (!/^[a-z0-9.]{3,32}$/.test(benutzername)) return done(s, err("Der Benutzername darf nur Kleinbuchstaben, Zahlen und Punkte enthalten (mindestens 3 Zeichen)."));
	if (!vorname || !nachname) return done(s, err("Vorname und Nachname sind Pflicht."));
	if (!email.includes("@")) return done(s, err("Bitte eine gültige E-Mail angeben."));
	const role = s.roles.find((item) => item.id === input.rolleId);
	if (!role) return done(s, err("Bitte eine Rolle wählen."));
	const departmentRequired = role.systemRole === "al" || role.permissions.viewScope === "department";
	const hasDepartmentField = departmentRequired || role.systemRole === "lehrer";
	if (departmentRequired && !input.abteilungId) return done(s, err("Für diese Rolle muss eine Abteilung ausgewählt werden."));
	if (s.users.some((item) => item.benutzername.toLowerCase() === benutzername && item.id !== id)) return done(s, err("Diesen Benutzernamen gibt es schon."));
	if (id) {
		const current = s.users.find((item) => item.id === id);
		if (!current) return done(s, err("Benutzer nicht gefunden."));
		const nextPassword = input.passwort.trim();
		const passwort = nextPassword || current.passwort;
		if (passwort.length < 4) return done(s, err("Das Passwort braucht mindestens 4 Zeichen."));
		const adminRole = s.roles.find((item) => item.systemRole === "admin");
		if (adminRole && current.rolleId === adminRole.id && input.rolleId !== adminRole.id && s.users.filter((item) => item.rolleId === adminRole.id).length <= 1) return done(s, err("Der letzte Administrator kann die Rolle nicht abgeben."));
		const next = {
			...current,
			benutzername,
			passwort,
			vorname,
			nachname,
			email,
			rolleId: role.id,
			abteilungId: hasDepartmentField ? input.abteilungId : null,
			demoPasswort: nextPassword ? null : current.demoPasswort ?? null
		};
		const entry = makeLog(ctx.user, "Benutzer geändert", `${fullName(next)} (${next.benutzername}) wurde gespeichert.`);
		return done({
			...s,
			users: s.users.map((item) => item.id === id ? next : item),
			logs: [entry, ...s.logs]
		}, ok());
	}
	if (input.passwort.trim().length < 4) return done(s, err("Das Passwort braucht mindestens 4 Zeichen."));
	const next = {
		id: nid("u"),
		benutzername,
		passwort: input.passwort.trim(),
		vorname,
		nachname,
		email,
		rolleId: role.id,
		abteilungId: hasDepartmentField ? input.abteilungId : null,
		demoPasswort: null
	};
	const entry = makeLog(ctx.user, "Benutzer angelegt", `${fullName(next)} (${next.benutzername}) wurde angelegt.`);
	return done({
		...s,
		users: [...s.users, next],
		logs: [entry, ...s.logs]
	}, ok());
}
function deleteUser$1(s, id) {
	const ctx = actorOf(s);
	if (!ctx || ctx.role.systemRole !== "admin") return done(s, err("Nur die Administration darf Benutzer löschen."));
	if (ctx.user.id === id) return done(s, err("Sie können sich nicht selbst löschen."));
	const user = s.users.find((item) => item.id === id);
	if (!user) return done(s, err("Benutzer nicht gefunden."));
	const adminRole = s.roles.find((item) => item.systemRole === "admin");
	if (adminRole && user.rolleId === adminRole.id) {
		if (s.users.filter((item) => item.rolleId === adminRole.id).length <= 1) return done(s, err("Der letzte Administrator kann nicht gelöscht werden."));
	}
	if (s.antraege.some((item) => item.erstellerId === id && ![
		"entwurf",
		"abgeschlossen",
		"archiviert",
		"zurueckgezogen"
	].includes(item.status))) return done(s, err("Dieser Benutzer hat noch laufende Anträge."));
	const entry = makeLog(ctx.user, "Benutzer gelöscht", `${fullName(user)} (${user.benutzername}) wurde entfernt.`);
	return done({
		...s,
		users: s.users.filter((item) => item.id !== id),
		antraege: s.antraege.filter((item) => !(item.erstellerId === id && item.status === "entwurf")),
		nachrichten: s.nachrichten.filter((item) => item.empfaengerId !== id),
		logs: [entry, ...s.logs]
	}, ok());
}
function saveRole$1(s, input, id) {
	const ctx = actorOf(s);
	if (!ctx || ctx.role.systemRole !== "admin") return done(s, err("Nur die Administration darf Rollen speichern."));
	const bezeichnung = input.bezeichnung.trim();
	const beschreibung = input.beschreibung.trim();
	if (bezeichnung.length < 2) return done(s, err("Bitte eine Bezeichnung angeben."));
	const existingRole = id ? s.roles.find((item) => item.id === id) : void 0;
	if (id && !existingRole) return done(s, err("Rolle nicht gefunden."));
	const permissions = parseRolePermissions(input.permissions);
	if (!permissions) return done(s, err("Bitte gültige Rollenrechte auswählen."));
	const lockedAdmin = existingRole?.systemRole === "admin";
	if (!lockedAdmin && !permissions.pages.inbox && !permissions.pages.applications && !permissions.pages.drafts && !permissions.pages.own && !permissions.pages.logs) return done(s, err("Mindestens eine Anwendungsseite muss erlaubt sein."));
	if (!lockedAdmin && permissions.createAntrag && !permissions.pages.drafts) return done(s, err("Zum Erstellen von Anträgen muss auch die Entwürfe-Seite erlaubt sein."));
	if (!lockedAdmin && permissions.createAntrag && permissions.viewScope === "none") return done(s, err("Zum Erstellen von Anträgen muss die Rolle auch Anträge sehen dürfen."));
	if (s.roles.some((item) => item.bezeichnung.toLowerCase() === bezeichnung.toLowerCase() && item.id !== id)) return done(s, err("Diese Bezeichnung gibt es schon."));
	if (id) {
		const current = existingRole;
		if (!current) return done(s, err("Rolle nicht gefunden."));
		const next = {
			...current,
			bezeichnung,
			beschreibung,
			permissions: current.systemRole === "admin" ? current.permissions : permissions
		};
		const entry = makeLog(ctx.user, "Rolle geändert", `Rolle „${bezeichnung}“ wurde gespeichert.`);
		return done({
			...s,
			roles: s.roles.map((item) => item.id === id ? next : item),
			logs: [entry, ...s.logs]
		}, ok());
	}
	const next = {
		id: nid("r"),
		bezeichnung,
		beschreibung,
		systemRole: null,
		permissions
	};
	const entry = makeLog(ctx.user, "Rolle angelegt", `Rolle „${bezeichnung}“ wurde angelegt.`);
	return done({
		...s,
		roles: [...s.roles, next],
		logs: [entry, ...s.logs]
	}, ok());
}
function deleteRole$1(s, id) {
	const ctx = actorOf(s);
	if (!ctx || ctx.role.systemRole !== "admin") return done(s, err("Nur die Administration darf Rollen löschen."));
	const role = s.roles.find((item) => item.id === id);
	if (!role) return done(s, err("Rolle nicht gefunden."));
	if (role.systemRole) return done(s, err("Systemrollen können nicht gelöscht werden."));
	if (s.users.some((item) => item.rolleId === id)) return done(s, err("Die Rolle ist noch Benutzern zugeordnet."));
	const entry = makeLog(ctx.user, "Rolle gelöscht", `Rolle „${role.bezeichnung}“ wurde entfernt.`);
	return done({
		...s,
		roles: s.roles.filter((item) => item.id !== id),
		logs: [entry, ...s.logs]
	}, ok());
}
function createEntwurf$1(s, abteilungId) {
	const ctx = actorOf(s);
	if (!ctx) return done(s, err("Nicht angemeldet."));
	if (!canCreateAntrag(ctx.role)) return done(s, err("Mit dieser Rolle können Sie keine Anträge stellen."));
	const id = nid("a");
	const nummer = `A-${s.seq}`;
	const stamp = nowIso();
	const draft = {
		id,
		nummer,
		erstellerId: ctx.user.id,
		erstellerName: fullName(ctx.user),
		abteilungId,
		anlass: "",
		titel: "",
		beschreibung: "",
		klasse: "",
		datum: "",
		raum: "",
		stunden: "",
		partner: "",
		kFeld: false,
		alKenntnis: true,
		status: "entwurf",
		erstelltAm: stamp,
		aktualisiertAm: stamp
	};
	const entry = makeLog(ctx.user, "Entwurf angelegt", `Entwurf ${nummer} für ${abteilungOf(abteilungId).kuerzel} angelegt.`, draft);
	return done({
		...s,
		antraege: [draft, ...s.antraege],
		seq: s.seq + 1,
		logs: [entry, ...s.logs]
	}, {
		ok: true,
		id
	});
}
function updateEntwurf$1(s, id, patch) {
	const ctx = actorOf(s);
	const antrag = s.antraege.find((item) => item.id === id);
	if (!ctx || !antrag) return done(s, err("Entwurf nicht gefunden."));
	if (!capabilities(ctx.user, ctx.role, antrag).editDraft) return done(s, err("Dieser Entwurf kann nicht gespeichert werden."));
	const next = {
		...antrag,
		...patch,
		aktualisiertAm: nowIso()
	};
	const entry = makeLog(ctx.user, "Entwurf gespeichert", `Entwurf ${antrag.nummer} wurde zwischengespeichert.`, antrag);
	return done({
		...s,
		antraege: s.antraege.map((item) => item.id === id ? next : item),
		logs: [entry, ...s.logs]
	}, ok());
}
function deleteEntwurf$1(s, id) {
	const ctx = actorOf(s);
	const antrag = s.antraege.find((item) => item.id === id);
	if (!ctx || !antrag) return done(s, err("Entwurf nicht gefunden."));
	if (!capabilities(ctx.user, ctx.role, antrag).editDraft) return done(s, err("Dieser Entwurf kann nicht gelöscht werden."));
	const entry = makeLog(ctx.user, "Entwurf gelöscht", `Entwurf ${antrag.nummer} wurde gelöscht.`, antrag);
	return done({
		...s,
		antraege: s.antraege.filter((item) => item.id !== id),
		logs: [entry, ...s.logs]
	}, ok());
}
function submitEntwurf$1(s, id) {
	const ctx = actorOf(s);
	const antrag = s.antraege.find((item) => item.id === id);
	if (!ctx || !antrag) return done(s, err("Entwurf nicht gefunden."));
	if (!capabilities(ctx.user, ctx.role, antrag).editDraft) return done(s, err("Dieser Entwurf kann nicht abgeschickt werden."));
	const problem = validateForm(antrag);
	if (problem) return done(s, err(problem));
	const leaders = byRole(s, "al", antrag.abteilungId);
	if (leaders.length === 0) return done(s, err("Für diese Abteilung ist kein Abteilungsleiter hinterlegt."));
	const stamp = nowIso();
	const next = {
		...antrag,
		status: "beim_al",
		aktualisiertAm: stamp
	};
	const dept = abteilungOf(antrag.abteilungId).kuerzel;
	const entry = makeLog(ctx.user, "Antrag eingereicht", `${antrag.nummer} an die Abteilung ${dept} geschickt.`, antrag);
	const notes = [...makeNotes(leaders, `Neuer Antrag ${antrag.nummer}`, `${fullName(ctx.user)} hat „${antrag.titel}“ für ${dept} eingereicht.`, antrag.id), ...makeNotes([ctx.user], `Antrag ${antrag.nummer} abgeschickt`, `„${antrag.titel}“ liegt jetzt bei der Abteilungsleitung.`, antrag.id)];
	return done({
		...s,
		antraege: s.antraege.map((item) => item.id === id ? next : item),
		logs: [entry, ...s.logs],
		nachrichten: [...notes, ...s.nachrichten]
	}, ok());
}
function withdraw$1(s, id, bemerkung) {
	const ctx = actorOf(s);
	const antrag = s.antraege.find((item) => item.id === id);
	if (!ctx || !antrag) return done(s, err("Antrag nicht gefunden."));
	if (!capabilities(ctx.user, ctx.role, antrag).withdraw) return done(s, err("Zurückziehen ist nur möglich, solange die Abteilungsleitung noch nicht abgezeichnet hat."));
	const next = {
		...antrag,
		status: "zurueckgezogen",
		aktualisiertAm: nowIso()
	};
	const entry = makeLog(ctx.user, "Antrag zurückgezogen", detail(`${antrag.nummer} wurde zurückgezogen.`, bemerkung), antrag);
	const notes = makeNotes(byRole(s, "al", antrag.abteilungId), `Antrag ${antrag.nummer} zurückgezogen`, `${fullName(ctx.user)} hat „${antrag.titel}“ zurückgezogen.`, antrag.id);
	return done({
		...s,
		antraege: s.antraege.map((item) => item.id === id ? next : item),
		logs: [entry, ...s.logs],
		nachrichten: [...notes, ...s.nachrichten]
	}, ok());
}
function setKFeld$1(s, id, kFeld) {
	const ctx = actorOf(s);
	const antrag = s.antraege.find((item) => item.id === id);
	if (!ctx || !antrag) return done(s, err("Antrag nicht gefunden."));
	if (!capabilities(ctx.user, ctx.role, antrag).saveK) return done(s, err("Feld K kann hier nicht gespeichert werden."));
	const next = {
		...antrag,
		kFeld,
		aktualisiertAm: nowIso()
	};
	const entry = makeLog(ctx.user, "Feld K gespeichert", `Feld K bei ${antrag.nummer}: ${kFeld ? "gesetzt" : "nicht gesetzt"}.`, antrag);
	return done({
		...s,
		antraege: s.antraege.map((item) => item.id === id ? next : item),
		logs: [entry, ...s.logs]
	}, ok());
}
function signAl$1(s, id, bemerkung, kFeld) {
	const ctx = actorOf(s);
	const antrag = s.antraege.find((item) => item.id === id);
	if (!ctx || !antrag) return done(s, err("Antrag nicht gefunden."));
	if (!capabilities(ctx.user, ctx.role, antrag).signAl) return done(s, err("Dieser Schritt ist im aktuellen Status nicht möglich."));
	const next = {
		...antrag,
		status: "beim_ssl",
		kFeld,
		aktualisiertAm: nowIso()
	};
	const entry = makeLog(ctx.user, "Vom Abteilungsleiter abgezeichnet", detail(`2-fache Bestätigung. Feld K: ${kFeld ? "gesetzt" : "nicht gesetzt"}.`, bemerkung), antrag);
	const notes = [...makeNotes(byRole(s, "ssl"), `Antrag ${antrag.nummer} zur Abzeichnung`, `„${antrag.titel}“ wurde von der Abteilungsleitung abgezeichnet.`, antrag.id), ...makeNotes(s.users.filter((item) => item.id === antrag.erstellerId), `Antrag ${antrag.nummer} abgezeichnet`, `Die Abteilungsleitung hat „${antrag.titel}“ abgezeichnet. Als Nächstes die stellvertretende Schulleitung.`, antrag.id)];
	if (kFeld) notes.push(...makeNotes(byRole(s, "sekretariat"), `Feld K bei ${antrag.nummer}`, `Beim Antrag „${antrag.titel}“ wurde Feld K neben Untis gesetzt. Bitte vormerken.`, antrag.id));
	return done({
		...s,
		antraege: s.antraege.map((item) => item.id === id ? next : item),
		logs: [entry, ...s.logs],
		nachrichten: [...notes, ...s.nachrichten]
	}, ok());
}
function reroute$1(s, id, abteilungId, bemerkung) {
	const ctx = actorOf(s);
	const antrag = s.antraege.find((item) => item.id === id);
	if (!ctx || !antrag) return done(s, err("Antrag nicht gefunden."));
	if (!capabilities(ctx.user, ctx.role, antrag).reroute) return done(s, err("Nur die zuständige Abteilungsleitung kann umleiten."));
	if (abteilungId === antrag.abteilungId) return done(s, err("Der Antrag liegt bereits in dieser Abteilung."));
	const leaders = byRole(s, "al", abteilungId);
	if (leaders.length === 0) return done(s, err("In der Zielabteilung ist kein Abteilungsleiter hinterlegt."));
	const from = abteilungOf(antrag.abteilungId).kuerzel;
	const to = abteilungOf(abteilungId).kuerzel;
	const next = {
		...antrag,
		abteilungId,
		aktualisiertAm: nowIso()
	};
	const entry = makeLog(ctx.user, "Antrag umgeleitet", detail(`${antrag.nummer} von ${from} nach ${to} umgeleitet.`, bemerkung), antrag);
	const notes = [...makeNotes(leaders, `Umgeleiteter Antrag ${antrag.nummer}`, `„${antrag.titel}“ wurde von ${from} an ${to} gegeben.`, antrag.id), ...makeNotes(s.users.filter((item) => item.id === antrag.erstellerId), `Antrag ${antrag.nummer} umgeleitet`, `Ihr Antrag wurde von ${from} nach ${to} umgeleitet.`, antrag.id)];
	return done({
		...s,
		antraege: s.antraege.map((item) => item.id === id ? next : item),
		logs: [entry, ...s.logs],
		nachrichten: [...notes, ...s.nachrichten]
	}, ok());
}
function signSsl$1(s, id, bemerkung) {
	const ctx = actorOf(s);
	const antrag = s.antraege.find((item) => item.id === id);
	if (!ctx || !antrag) return done(s, err("Antrag nicht gefunden."));
	if (!capabilities(ctx.user, ctx.role, antrag).signSsl) return done(s, err("Dieser Schritt ist im aktuellen Status nicht möglich."));
	const next = {
		...antrag,
		status: "beim_sl",
		aktualisiertAm: nowIso()
	};
	const entry = makeLog(ctx.user, "Vom stellv. Schulleiter abgezeichnet", detail("2-fache Bestätigung.", bemerkung), antrag);
	const notes = [...makeNotes(byRole(s, "sl"), `Antrag ${antrag.nummer} zur Entscheidung`, `„${antrag.titel}“ wartet auf Genehmigung oder Ablehnung.`, antrag.id), ...makeNotes(s.users.filter((item) => item.id === antrag.erstellerId), `Antrag ${antrag.nummer} bei der Schulleitung`, `Die stellvertretende Schulleitung hat „${antrag.titel}“ abgezeichnet.`, antrag.id)];
	return done({
		...s,
		antraege: s.antraege.map((item) => item.id === id ? next : item),
		logs: [entry, ...s.logs],
		nachrichten: [...notes, ...s.nachrichten]
	}, ok());
}
function approve$1(s, id, bemerkung) {
	const ctx = actorOf(s);
	const antrag = s.antraege.find((item) => item.id === id);
	if (!ctx || !antrag) return done(s, err("Antrag nicht gefunden."));
	if (!capabilities(ctx.user, ctx.role, antrag).approve) return done(s, err("Nur die Schulleitung kann in diesem Status genehmigen."));
	const next = {
		...antrag,
		status: "genehmigt",
		aktualisiertAm: nowIso()
	};
	const entry = makeLog(ctx.user, "Antrag genehmigt", detail(`${antrag.nummer} genehmigt.`, bemerkung), antrag);
	const kText = antrag.kFeld ? " Feld K ist gesetzt, bitte neben Untis berücksichtigen." : "";
	const notes = [...makeNotes(byRole(s, "sekretariat"), `Antrag ${antrag.nummer} genehmigt`, `„${antrag.titel}“ wurde genehmigt und wartet auf Ihre Abzeichnung.${kText}`, antrag.id), ...makeNotes(s.users.filter((item) => item.id === antrag.erstellerId), `Antrag ${antrag.nummer} genehmigt`, `Die Schulleitung hat „${antrag.titel}“ genehmigt. Das Sekretariat zeichnet noch ab.`, antrag.id)];
	return done({
		...s,
		antraege: s.antraege.map((item) => item.id === id ? next : item),
		logs: [entry, ...s.logs],
		nachrichten: [...notes, ...s.nachrichten]
	}, ok());
}
function reject$1(s, id, bemerkung) {
	const ctx = actorOf(s);
	const antrag = s.antraege.find((item) => item.id === id);
	if (!ctx || !antrag) return done(s, err("Antrag nicht gefunden."));
	if (!capabilities(ctx.user, ctx.role, antrag).reject) return done(s, err("Nur die Schulleitung kann in diesem Status ablehnen."));
	const next = {
		...antrag,
		status: "abgelehnt",
		alKenntnis: false,
		aktualisiertAm: nowIso()
	};
	const entry = makeLog(ctx.user, "Antrag abgelehnt", detail(`${antrag.nummer} abgelehnt. Abteilungsleitung zur Kenntnisnahme gebeten.`, bemerkung), antrag);
	const notes = [
		...makeNotes(byRole(s, "al", antrag.abteilungId), `Ablehnung ${antrag.nummer} – Kenntnisnahme`, `Die Schulleitung hat „${antrag.titel}“ abgelehnt. Bitte die Kenntnisnahme am Antrag bestätigen.`, antrag.id),
		...makeNotes(byRole(s, "sekretariat"), `Abgelehnter Antrag ${antrag.nummer}`, `„${antrag.titel}“ wurde abgelehnt und wartet auf die Abzeichnung des Sekretariats.`, antrag.id),
		...makeNotes(s.users.filter((item) => item.id === antrag.erstellerId), `Antrag ${antrag.nummer} abgelehnt`, `Die Schulleitung hat „${antrag.titel}“ abgelehnt.`, antrag.id)
	];
	return done({
		...s,
		antraege: s.antraege.map((item) => item.id === id ? next : item),
		logs: [entry, ...s.logs],
		nachrichten: [...notes, ...s.nachrichten]
	}, ok());
}
function signSek$1(s, id, bemerkung) {
	const ctx = actorOf(s);
	const antrag = s.antraege.find((item) => item.id === id);
	if (!ctx || !antrag) return done(s, err("Antrag nicht gefunden."));
	if (!capabilities(ctx.user, ctx.role, antrag).signSek) return done(s, err("Das Sekretariat kann diesen Antrag gerade nicht abzeichnen."));
	const approved = antrag.status === "genehmigt";
	const next = {
		...antrag,
		status: approved ? "abgeschlossen" : "archiviert",
		aktualisiertAm: nowIso()
	};
	const entry = makeLog(ctx.user, "Vom Sekretariat abgezeichnet", detail(approved ? "Doppelte Abzeichnung. Antrag abgeschlossen." : "Doppelte Abzeichnung nach Ablehnung. Antrag archiviert.", bemerkung), antrag);
	const notes = makeNotes(s.users.filter((item) => item.id === antrag.erstellerId), approved ? `Antrag ${antrag.nummer} abgeschlossen` : `Antrag ${antrag.nummer} archiviert`, approved ? `Das Sekretariat hat „${antrag.titel}“ abgezeichnet. Der Vorgang ist abgeschlossen.` : `Das Sekretariat hat die Ablehnung von „${antrag.titel}“ abgezeichnet. Der Vorgang ist archiviert.`, antrag.id);
	return done({
		...s,
		antraege: s.antraege.map((item) => item.id === id ? next : item),
		logs: [entry, ...s.logs],
		nachrichten: [...notes, ...s.nachrichten]
	}, ok());
}
function rollback$1(s, id, bemerkung) {
	const ctx = actorOf(s);
	const antrag = s.antraege.find((item) => item.id === id);
	if (!ctx || !antrag) return done(s, err("Antrag nicht gefunden."));
	const caps = capabilities(ctx.user, ctx.role, antrag);
	let status = null;
	let aktion = "";
	let text = "";
	let recipients = [];
	if (caps.rollbackSl) {
		status = "rueck_ssl";
		aktion = "Genehmigung zurückgezogen";
		text = `Die Schulleitung hat die Genehmigung von „${antrag.titel}“ zurückgezogen.`;
		recipients = byRole(s, "ssl");
	} else if (caps.rollbackSsl) {
		status = "rueck_al";
		aktion = "Abzeichnung SSL zurückgezogen";
		text = `Die stellvertretende Schulleitung hat die Abzeichnung von „${antrag.titel}“ zurückgezogen.`;
		recipients = byRole(s, "al", antrag.abteilungId);
	} else if (caps.rollbackAl) {
		status = "archiviert";
		aktion = "Abzeichnung AL zurückgezogen";
		text = `Die Rückabwicklung von „${antrag.titel}“ ist abgeschlossen. Der Antrag ist archiviert.`;
		recipients = [...s.users.filter((item) => item.id === antrag.erstellerId), ...byRole(s, "sekretariat")];
	} else return done(s, err("Eine Rückabwicklung ist in diesem Status nicht möglich."));
	const next = {
		...antrag,
		status,
		aktualisiertAm: nowIso()
	};
	const entry = makeLog(ctx.user, aktion, detail(text, bemerkung), antrag);
	const notes = makeNotes(recipients, `${aktion}: ${antrag.nummer}`, text, antrag.id);
	return done({
		...s,
		antraege: s.antraege.map((item) => item.id === id ? next : item),
		logs: [entry, ...s.logs],
		nachrichten: [...notes, ...s.nachrichten]
	}, ok());
}
function kenntnis$1(s, id) {
	const ctx = actorOf(s);
	const antrag = s.antraege.find((item) => item.id === id);
	if (!ctx || !antrag) return done(s, err("Antrag nicht gefunden."));
	if (!capabilities(ctx.user, ctx.role, antrag).kenntnis) return done(s, err("Keine Kenntnisnahme nötig."));
	const next = {
		...antrag,
		alKenntnis: true,
		aktualisiertAm: nowIso()
	};
	const entry = makeLog(ctx.user, "Kenntnisnahme Abteilungsleiter", `Ablehnung von ${antrag.nummer} zur Kenntnis genommen.`, antrag);
	const notes = makeNotes(s.users.filter((item) => item.id === antrag.erstellerId), `Kenntnisnahme zu ${antrag.nummer}`, `Die Abteilungsleitung hat die Ablehnung von „${antrag.titel}“ bestätigt.`, antrag.id);
	return done({
		...s,
		antraege: s.antraege.map((item) => item.id === id ? next : item),
		logs: [entry, ...s.logs],
		nachrichten: [...notes, ...s.nachrichten]
	}, ok());
}
function markGelesen$1(s, id) {
	const userId = s.sessionUserId;
	return {
		...s,
		nachrichten: s.nachrichten.map((item) => item.id === id && item.empfaengerId === userId ? {
			...item,
			gelesen: true
		} : item)
	};
}
function markAllGelesen$1(s) {
	const userId = s.sessionUserId;
	return {
		...s,
		nachrichten: s.nachrichten.map((item) => item.empfaengerId === userId ? {
			...item,
			gelesen: true
		} : item)
	};
}
var scryptAsync = promisify(scrypt);
var COOKIE = "uo_session";
function fail(error) {
	return {
		ok: false,
		error
	};
}
function secret() {
	return process.env.BETTER_AUTH_SECRET || process.env.AUTH_SECRET || "unterrichtsorganisation-schulportal";
}
function signSession(userId) {
	const exp = Date.now() + 432e5;
	const body = Buffer.from(JSON.stringify({
		userId,
		exp
	})).toString("base64url");
	return `${body}.${createHmac("sha256", secret()).update(body).digest("base64url")}`;
}
function readSession(token) {
	if (!token) return null;
	const dot = token.lastIndexOf(".");
	if (dot <= 0) return null;
	const body = token.slice(0, dot);
	const sig = token.slice(dot + 1);
	const expected = createHmac("sha256", secret()).update(body).digest("base64url");
	const a = Buffer.from(sig);
	const b = Buffer.from(expected);
	if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
	try {
		const parsed = JSON.parse(Buffer.from(body, "base64url").toString());
		if (typeof parsed.userId !== "string" || typeof parsed.exp !== "number" || parsed.exp < Date.now()) return null;
		return parsed.userId;
	} catch {
		return null;
	}
}
function currentUserId() {
	return readSession(getCookie(COOKIE));
}
function writeSession(userId) {
	setCookie(COOKIE, signSession(userId), {
		httpOnly: true,
		sameSite: "lax",
		path: "/",
		maxAge: 43200
	});
}
function clearSession() {
	deleteCookie(COOKIE, { path: "/" });
}
async function hashPassword(password) {
	const salt = randomBytes(16).toString("base64url");
	return `scrypt$${salt}$${(await scryptAsync(password, salt, 32)).toString("base64url")}`;
}
async function verifyPassword(password, stored) {
	const [kind, salt, hash] = stored.split("$");
	if (kind !== "scrypt" || !salt || !hash) return false;
	const actual = await scryptAsync(password, salt, 32);
	const expected = Buffer.from(hash, "base64url");
	if (actual.length !== expected.length) return false;
	return timingSafeEqual(actual, expected);
}
async function buildSeed() {
	const state = freshState();
	state.users = await Promise.all(state.users.map(async (user) => ({
		...user,
		demoPasswort: user.passwort,
		passwort: await hashPassword(user.passwort)
	})));
	return state;
}
var empty = () => ({
	users: [],
	roles: [],
	antraege: [],
	logs: [],
	nachrichten: [],
	seq: 1009,
	sessionUserId: null
});
async function readState(sql) {
	const roles = await sql`select id, bezeichnung, beschreibung, system_role, permissions from rollen order by bezeichnung`;
	const users = await sql`select id, benutzername, passwort_hash, demo_passwort, vorname, nachname, email, rolle_id, abteilung_id from benutzer`;
	const antraege = await sql`select * from antraege`;
	const logs = await sql`select * from log_eintraege order by zeitpunkt desc`;
	const notes = await sql`select * from nachrichten`;
	const meta = await sql`select seq from portal_meta where id = 1`;
	const profilRows = await sql`select bezeichnung, notiz from datenbank_profil where id = 1`;
	return {
		state: {
			roles: roles.map((row) => ({
				id: row.id,
				bezeichnung: row.bezeichnung,
				beschreibung: row.beschreibung,
				systemRole: row.system_role,
				permissions: parseRolePermissions(row.permissions) ?? defaultRolePermissions(row.system_role)
			})),
			users: users.map((row) => ({
				id: row.id,
				benutzername: row.benutzername,
				passwort: row.passwort_hash,
				demoPasswort: row.demo_passwort,
				vorname: row.vorname,
				nachname: row.nachname,
				email: row.email,
				rolleId: row.rolle_id,
				abteilungId: row.abteilung_id
			})),
			antraege: antraege.map(mapAntrag),
			logs: logs.map(mapLog),
			nachrichten: notes.map(mapNote),
			seq: meta[0]?.seq ?? 1009,
			sessionUserId: null
		},
		profil: profilRows[0] ?? {
			bezeichnung: "",
			notiz: ""
		}
	};
}
function mapAntrag(row) {
	return {
		id: row.id,
		nummer: row.nummer,
		erstellerId: row.ersteller_id,
		erstellerName: row.ersteller_name,
		abteilungId: row.abteilung_id,
		anlass: row.anlass,
		titel: row.titel,
		beschreibung: row.beschreibung,
		klasse: row.klasse,
		datum: row.datum,
		raum: row.raum,
		stunden: row.stunden,
		partner: row.partner,
		kFeld: row.k_feld,
		alKenntnis: row.al_kenntnis,
		status: row.status,
		erstelltAm: row.erstellt_am,
		aktualisiertAm: row.aktualisiert_am
	};
}
function mapLog(row) {
	return {
		id: row.id,
		zeitpunkt: row.zeitpunkt,
		aktion: row.aktion,
		benutzerId: row.benutzer_id,
		benutzerName: row.benutzer_name,
		details: row.details,
		antragId: row.antrag_id,
		antragNummer: row.antrag_nummer
	};
}
function mapNote(row) {
	return {
		id: row.id,
		empfaengerId: row.empfaenger_id,
		titel: row.titel,
		text: row.text,
		gelesen: row.gelesen,
		erstelltAm: row.erstellt_am,
		antragId: row.antrag_id
	};
}
async function writeState(sql, state) {
	await sql`delete from nachrichten`;
	await sql`delete from log_eintraege`;
	await sql`delete from antraege`;
	await sql`delete from benutzer`;
	await sql`delete from rollen`;
	for (const role of state.roles) await sql`insert into rollen (id, bezeichnung, beschreibung, system_role, permissions) values (${role.id}, ${role.bezeichnung}, ${role.beschreibung}, ${role.systemRole}, ${JSON.stringify(role.permissions)}::jsonb)`;
	for (const user of state.users) await sql`insert into benutzer (id, benutzername, passwort_hash, demo_passwort, vorname, nachname, email, rolle_id, abteilung_id) values (${user.id}, ${user.benutzername}, ${user.passwort}, ${user.demoPasswort ?? null}, ${user.vorname}, ${user.nachname}, ${user.email}, ${user.rolleId}, ${user.abteilungId})`;
	for (const antrag of state.antraege) await sql`insert into antraege (id, nummer, ersteller_id, ersteller_name, abteilung_id, anlass, titel, beschreibung, klasse, datum, raum, stunden, partner, k_feld, al_kenntnis, status, erstellt_am, aktualisiert_am) values (${antrag.id}, ${antrag.nummer}, ${antrag.erstellerId}, ${antrag.erstellerName}, ${antrag.abteilungId}, ${antrag.anlass}, ${antrag.titel}, ${antrag.beschreibung}, ${antrag.klasse}, ${antrag.datum}, ${antrag.raum}, ${antrag.stunden}, ${antrag.partner}, ${antrag.kFeld}, ${antrag.alKenntnis}, ${antrag.status}, ${antrag.erstelltAm}, ${antrag.aktualisiertAm})`;
	for (const log of state.logs) await sql`insert into log_eintraege (id, zeitpunkt, aktion, benutzer_id, benutzer_name, details, antrag_id, antrag_nummer) values (${log.id}, ${log.zeitpunkt}, ${log.aktion}, ${log.benutzerId}, ${log.benutzerName}, ${log.details}, ${log.antragId}, ${log.antragNummer})`;
	for (const note of state.nachrichten) await sql`insert into nachrichten (id, empfaenger_id, titel, text, gelesen, erstellt_am, antrag_id) values (${note.id}, ${note.empfaengerId}, ${note.titel}, ${note.text}, ${note.gelesen}, ${note.erstelltAm}, ${note.antragId})`;
	await sql`insert into portal_meta (id, seq) values (1, ${state.seq}) on conflict (id) do update set seq = excluded.seq`;
}
function present(state, userId, profil) {
	const directory = state.users.filter((user) => user.demoPasswort).map((user) => ({
		benutzername: user.benutzername,
		passwort: user.demoPasswort ?? "",
		vorname: user.vorname,
		nachname: user.nachname,
		rolle: state.roles.find((role) => role.id === user.rolleId)?.bezeichnung ?? "",
		abteilungId: user.abteilungId
	}));
	const dbBase = {
		quelle: dbSource === "neon" ? "eigene" : "vorschau",
		bezeichnung: profil.bezeichnung,
		notiz: profil.notiz,
		tabellen: [
			{
				name: "Rollen",
				zeilen: state.roles.length
			},
			{
				name: "Benutzer",
				zeilen: state.users.length
			},
			{
				name: "Anträge",
				zeilen: state.antraege.length
			},
			{
				name: "Protokoll",
				zeilen: state.logs.length
			},
			{
				name: "Nachrichten",
				zeilen: state.nachrichten.length
			}
		]
	};
	if (!userId) return {
		session: {
			...empty(),
			sessionUserId: null
		},
		directory,
		db: null
	};
	const user = state.users.find((item) => item.id === userId);
	const role = user ? state.roles.find((item) => item.id === user.rolleId) : void 0;
	if (!user || !role) return {
		session: {
			...empty(),
			sessionUserId: null
		},
		directory,
		db: null
	};
	const strip = (item) => ({
		...item,
		passwort: "",
		demoPasswort: null
	});
	const admin = role.systemRole === "admin";
	return {
		session: {
			users: admin ? state.users.map(strip) : [strip(user)],
			roles: state.roles,
			antraege: state.antraege.filter((antrag) => (antrag.status !== "entwurf" || role.permissions.pages.drafts) && canView(user, role, antrag)),
			nachrichten: role.permissions.pages.inbox ? state.nachrichten.filter((item) => item.empfaengerId === user.id) : [],
			logs: role.permissions.pages.logs ? state.logs : [],
			seq: state.seq,
			sessionUserId: user.id
		},
		directory,
		db: admin ? dbBase : null
	};
}
async function loadLocked(sql, userId) {
	if (dbSource === "neon") await sql`select pg_advisory_xact_lock(420042)`;
	const { state: initialState, profil } = await readState(sql);
	let state = initialState;
	if (state.roles.length === 0) {
		state = await buildSeed();
		await writeState(sql, state);
	}
	state.sessionUserId = userId;
	return {
		state,
		profil,
		snap: present(state, userId, profil)
	};
}
async function loadPortal() {
	const userId = currentUserId();
	return withDbTransaction(async (sql) => {
		return (await loadLocked(sql, userId)).snap;
	});
}
async function login(benutzername, passwort) {
	const name = benutzername.trim().toLowerCase();
	return withDbTransaction(async (sql) => {
		const loaded = await loadLocked(sql, null);
		const user = loaded.state.users.find((item) => item.benutzername.toLowerCase() === name);
		if (!user || !await verifyPassword(passwort, user.passwort)) return fail("Benutzername oder Passwort ist falsch.");
		const role = loaded.state.roles.find((item) => item.id === user.rolleId);
		if (!role) return fail("Dem Benutzer ist keine gültige Rolle zugeordnet.");
		const next = recordLogin({
			...loaded.state,
			sessionUserId: user.id
		}, user);
		await writeState(sql, next);
		writeSession(user.id);
		return {
			ok: true,
			to: homeFor(role),
			snap: present(next, user.id, loaded.profil)
		};
	});
}
async function logout() {
	clearSession();
	return withDbTransaction(async (sql) => {
		return {
			ok: true,
			snap: (await loadLocked(sql, null)).snap
		};
	});
}
async function resetDemo() {
	const userId = currentUserId();
	return withDbTransaction(async (sql) => {
		const loaded = await loadLocked(sql, userId);
		const actor = loaded.state.users.find((item) => item.id === userId);
		const role = actor ? loaded.state.roles.find((item) => item.id === actor.rolleId) : void 0;
		if (!actor || role?.systemRole !== "admin") return fail("Nur die Administration kann die Demodaten zurücksetzen.");
		const seed = await buildSeed();
		await writeState(sql, seed);
		clearSession();
		return {
			ok: true,
			snap: present(seed, null, loaded.profil)
		};
	});
}
async function mutate(change) {
	const userId = currentUserId();
	if (!userId) return fail("Nicht angemeldet.");
	return withDbTransaction(async (sql) => {
		const loaded = await loadLocked(sql, userId);
		const changed = change(loaded.state);
		const next = "result" in changed ? changed.state : changed;
		const result = "result" in changed ? changed.result : { ok: true };
		if (!result.ok) return result;
		await writeState(sql, next);
		return {
			ok: true,
			snap: present(next, userId, loaded.profil)
		};
	});
}
async function saveUser(input, id) {
	const plain = input.passwort.trim();
	if (plain && plain.length < 4) return fail("Das Passwort braucht mindestens 4 Zeichen.");
	if (!id && plain.length < 4) return fail("Das Passwort braucht mindestens 4 Zeichen.");
	const passwort = plain ? await hashPassword(plain) : "";
	return mutate((state) => saveUser$1(state, {
		...input,
		passwort
	}, id));
}
function deleteUser(id) {
	return mutate((state) => deleteUser$1(state, id));
}
function saveRole(input, id) {
	return mutate((state) => saveRole$1(state, input, id));
}
function deleteRole(id) {
	return mutate((state) => deleteRole$1(state, id));
}
async function createEntwurf(abteilungId) {
	const userId = currentUserId();
	if (!userId) return fail("Nicht angemeldet.");
	return withDbTransaction(async (sql) => {
		const loaded = await loadLocked(sql, userId);
		const changed = createEntwurf$1(loaded.state, abteilungId);
		if (!changed.result.ok) return changed.result;
		await writeState(sql, changed.state);
		return {
			ok: true,
			id: changed.result.id,
			snap: present(changed.state, userId, loaded.profil)
		};
	});
}
function updateEntwurf(id, patch) {
	return mutate((state) => updateEntwurf$1(state, id, patch));
}
function deleteEntwurf(id) {
	return mutate((state) => deleteEntwurf$1(state, id));
}
function submitEntwurf(id) {
	return mutate((state) => submitEntwurf$1(state, id));
}
function withdraw(id, bemerkung) {
	return mutate((state) => withdraw$1(state, id, bemerkung));
}
function setKFeld(id, kFeld) {
	return mutate((state) => setKFeld$1(state, id, kFeld));
}
function signAl(id, bemerkung, kFeld) {
	return mutate((state) => signAl$1(state, id, bemerkung, kFeld));
}
function reroute(id, abteilungId, bemerkung) {
	return mutate((state) => reroute$1(state, id, abteilungId, bemerkung));
}
function signSsl(id, bemerkung) {
	return mutate((state) => signSsl$1(state, id, bemerkung));
}
function approve(id, bemerkung) {
	return mutate((state) => approve$1(state, id, bemerkung));
}
function reject(id, bemerkung) {
	return mutate((state) => reject$1(state, id, bemerkung));
}
function signSek(id, bemerkung) {
	return mutate((state) => signSek$1(state, id, bemerkung));
}
function rollback(id, bemerkung) {
	return mutate((state) => rollback$1(state, id, bemerkung));
}
function kenntnis(id) {
	return mutate((state) => kenntnis$1(state, id));
}
function markGelesen(id) {
	return mutate((state) => markGelesen$1(state, id));
}
function markAllGelesen() {
	return mutate((state) => markAllGelesen$1(state));
}
async function saveDatabase(bezeichnung, notiz) {
	const name = bezeichnung.trim().slice(0, 80);
	const note = notiz.trim().slice(0, 280);
	if (name.length < 2) return fail("Bitte einen Namen für die Datenbank eintragen.");
	const userId = currentUserId();
	if (!userId) return fail("Nicht angemeldet.");
	return withDbTransaction(async (sql) => {
		const loaded = await loadLocked(sql, userId);
		const actor = loaded.state.users.find((item) => item.id === userId);
		if ((actor ? loaded.state.roles.find((item) => item.id === actor.rolleId) : void 0)?.systemRole !== "admin") return fail("Nur die Administration trägt die Datenbank ein.");
		await sql`update datenbank_profil set bezeichnung = ${name}, notiz = ${note} where id = 1`;
		return {
			ok: true,
			snap: present(loaded.state, userId, {
				bezeichnung: name,
				notiz: note
			})
		};
	});
}
export { approve, createEntwurf, deleteEntwurf, deleteRole, deleteUser, kenntnis, loadPortal, login, logout, markAllGelesen, markGelesen, reject, reroute, resetDemo, rollback, saveDatabase, saveRole, saveUser, setKFeld, signAl, signSek, signSsl, submitEntwurf, updateEntwurf, withdraw };
