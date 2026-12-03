import { createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { deleteCookie, getCookie, setCookie } from "@tanstack/react-start/server";
import { withDbTransaction, type Sql } from "@/lib/db";
import {
  type AbteilungId,
  type Antrag,
  type AntragForm,
  type AntragStatus,
  type Benutzer,
  type DbInfo,
  type LoginCard,
  type LogEintrag,
  type Nachricht,
  type Persisted,
  type PortalSnap,
  type RolePermissions,
  type SystemRole,
  type UserInput,
  canView,
  defaultRolePermissions,
  freshState,
  homeFor,
  parseRolePermissions,
} from "@/lib/domain";
import * as engine from "@/lib/engine";
import {
  buildUntisWorkflowPreview,
  buildUntisWorkflowNotifications,
  normalizeUntisRecipientMappings,
  untisSettingsFromForm,
  untisSettingsToForm,
  type UntisNotificationSettings,
  type UntisNotificationSettingsForm,
} from "@/lib/untis-notifications";
import {
  sendUntisMessage,
  sendUntisWorkflowMessage,
  UntisDeliveryError,
  untisConfigFromEnv,
  type UntisManualMessage,
} from "@/lib/untis.server";

const scryptAsync = promisify(scrypt);
const COOKIE = "uo_session";

export type Snap = PortalSnap;

type Fail = { ok: false; error: string };
type OkSnap = { ok: true; snap: Snap; notificationWarning?: string };
type LoginOk = { ok: true; to: ReturnType<typeof homeFor>; snap: Snap };
type DraftOk = { ok: true; id: string; snap: Snap };
type UntisOutboxStatus = "pending" | "sending" | "sent" | "failed" | "unknown";
type UntisSettingsRow = {
  tenant_id: string;
  school_year_id: string;
  enabled: boolean;
  recipients: unknown;
};
type UntisOutboxRow = {
  id: string;
  subject: string;
  content: string;
  recipient_ids: unknown;
  tenant_id: string;
  school_year_id: string;
};
type UntisDeliverySummary = {
  id: string;
  createdAt: string;
  subject: string;
  status: UntisOutboxStatus;
  recipientCount: number;
  error: string | null;
};
type UntisPreviewSummary = {
  id: string;
  antragId: string;
  createdAt: string;
  subject: string;
  content: string;
  recipientLabels: string[];
  recipientUserIds: number[];
};

function fail(error: string): Fail {
  return { ok: false, error };
}

async function isCurrentAdmin(sql: Sql, userId: string): Promise<boolean> {
  const rows = await sql<{ system_role: SystemRole | null }>`
    select r.system_role
    from benutzer b
    join rollen r on r.id = b.rolle_id
    where b.id = ${userId}
    limit 1
  `;
  return rows[0]?.system_role === "admin";
}

async function readUntisSettings(sql: Sql): Promise<UntisNotificationSettings> {
  const rows = await sql<UntisSettingsRow>`
    select tenant_id, school_year_id, enabled, recipients
    from untis_notification_settings
    where id = 1
  `;
  const row = rows[0];
  if (!row) throw new Error("Untis-Einstellungen fehlen. Bitte die Datenbankmigration ausführen.");
  return {
    tenantId: row.tenant_id,
    schoolYearId: row.school_year_id,
    enabled: row.enabled,
    recipients: normalizeUntisRecipientMappings(row.recipients),
  };
}

async function enqueueUntisNotifications(
  sql: Sql,
  before: Persisted,
  after: Persisted,
  settings: UntisNotificationSettings,
): Promise<string[]> {
  const notifications = buildUntisWorkflowNotifications(before, after, settings);
  const queued: string[] = [];
  for (const notification of notifications) {
    const id = crypto.randomUUID();
    const rows = await sql<{ id: string }>`
      insert into untis_notification_outbox (
        id, event_key, antrag_id, subject, content, recipient_ids, tenant_id, school_year_id
      ) values (
        ${id}, ${notification.eventKey}, ${notification.antragId}, ${notification.subject},
        ${notification.content}, ${JSON.stringify(notification.recipientUserIds)}::jsonb,
        ${settings.tenantId}, ${settings.schoolYearId}
      )
      on conflict (event_key) do nothing
      returning id
    `;
    if (rows[0]) queued.push(rows[0].id);
  }
  return queued;
}

async function recordUntisPreview(
  sql: Sql,
  before: Persisted,
  after: Persisted,
  settings: UntisNotificationSettings,
): Promise<void> {
  if (settings.enabled) return;
  const previews = buildUntisWorkflowPreview(before, after, settings);
  for (const preview of previews) {
    await sql`
      insert into untis_notification_preview_log (
        id, event_key, antrag_id, subject, content, recipient_labels, recipient_ids,
        tenant_id, school_year_id
      ) values (
        ${crypto.randomUUID()}, ${preview.eventKey}, ${preview.antragId}, ${preview.subject},
        ${preview.content}, ${JSON.stringify(preview.recipientLabels)}::jsonb,
        ${JSON.stringify(preview.recipientUserIds)}::jsonb, ${settings.tenantId}, ${settings.schoolYearId}
      )
      on conflict (event_key) do nothing
    `;
  }
}

function outboxRecipientIds(value: unknown): number[] {
  if (!Array.isArray(value)) {
    throw new Error("Die gespeicherte Untis-Empfängerliste ist ungültig.");
  }
  const ids = value.filter(
    (id): id is number => typeof id === "number" && Number.isSafeInteger(id) && id > 0,
  );
  if (ids.length === 0 || ids.length !== value.length || new Set(ids).size !== ids.length) {
    throw new Error("Die gespeicherte Untis-Empfängerliste ist ungültig.");
  }
  return ids;
}

async function dispatchUntisNotification(id: string): Promise<string | undefined> {
  const row = await withDbTransaction(async (sql) => {
    const rows = await sql<UntisOutboxRow>`
      update untis_notification_outbox
      set status = 'sending', updated_at = now()
      where id = ${id} and status = 'pending'
      returning id, subject, content, recipient_ids, tenant_id, school_year_id
    `;
    return rows[0] ?? null;
  });
  if (!row) return undefined;

  try {
    const recipientUserIds = outboxRecipientIds(row.recipient_ids);
    const config = untisConfigFromEnv(process.env, {
      tenantId: row.tenant_id,
      schoolYearId: row.school_year_id,
    });
    await sendUntisWorkflowMessage(
      { recipientUserIds, subject: row.subject, content: row.content },
      config,
    );
    await withDbTransaction(async (sql) => {
      await sql`
        update untis_notification_outbox
        set status = 'sent', error = null, sent_at = now(), updated_at = now()
        where id = ${row.id} and status = 'sending'
      `;
    });
    return undefined;
  } catch (error) {
    const status: UntisOutboxStatus =
      error instanceof UntisDeliveryError && error.deliveryStatus === "unknown" ? "unknown" : "failed";
    const message = error instanceof Error ? error.message : "Untis-Versand fehlgeschlagen.";
    await withDbTransaction(async (sql) => {
      await sql`
        update untis_notification_outbox
        set status = ${status}, error = ${message}, updated_at = now()
        where id = ${row.id} and status = 'sending'
      `;
    });
    console.error("[WebUntis] Workflow notification delivery failed", { outboxId: row.id, status });
    return status === "unknown"
      ? "Antrag gespeichert; der Untis-Versand ist unklar. Vor einem erneuten Versuch bitte den Posteingang prüfen."
      : "Antrag gespeichert, aber die Untis-Nachricht wurde nicht versendet. Die Administration kann den Versand prüfen.";
  }
}

async function dispatchUntisNotifications(ids: string[]): Promise<string | undefined> {
  const warnings: string[] = [];
  for (const id of ids) {
    const warning = await dispatchUntisNotification(id);
    if (warning) warnings.push(warning);
  }
  return warnings.length > 0 ? [...new Set(warnings)].join(" ") : undefined;
}

function secret(): string {
  return process.env.BETTER_AUTH_SECRET || process.env.AUTH_SECRET || "unterrichtsorganisation-schulportal";
}

function signSession(userId: string): string {
  const exp = Date.now() + 12 * 60 * 60 * 1000;
  const body = Buffer.from(JSON.stringify({ userId, exp })).toString("base64url");
  const sig = createHmac("sha256", secret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

function readSession(token: string | undefined): string | null {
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
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString()) as { userId?: unknown; exp?: unknown };
    if (typeof parsed.userId !== "string" || typeof parsed.exp !== "number" || parsed.exp < Date.now()) return null;
    return parsed.userId;
  } catch {
    return null;
  }
}

function currentUserId(): string | null {
  return readSession(getCookie(COOKIE));
}

function writeSession(userId: string) {
  setCookie(COOKIE, signSession(userId), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
}

function clearSession() {
  deleteCookie(COOKIE, { path: "/" });
}

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("base64url");
  const hash = (await scryptAsync(password, salt, 32)) as Buffer;
  return `scrypt$${salt}$${hash.toString("base64url")}`;
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [kind, salt, hash] = stored.split("$");
  if (kind !== "scrypt" || !salt || !hash) return false;
  const actual = (await scryptAsync(password, salt, 32)) as Buffer;
  const expected = Buffer.from(hash, "base64url");
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

async function buildSeed(): Promise<Persisted> {
  const state = freshState();
  state.users = await Promise.all(
    state.users.map(async (user) => ({
      ...user,
      demoPasswort: user.passwort,
      passwort: await hashPassword(user.passwort),
    })),
  );
  return state;
}

const empty = (): Persisted => ({
  users: [],
  roles: [],
  antraege: [],
  logs: [],
  nachrichten: [],
  seq: 1009,
  sessionUserId: null,
});

type RolleRow = {
  id: string;
  bezeichnung: string;
  beschreibung: string;
  system_role: SystemRole | null;
  permissions: unknown;
};
type UserRow = {
  id: string;
  benutzername: string;
  passwort_hash: string;
  demo_passwort: string | null;
  vorname: string;
  nachname: string;
  email: string;
  rolle_id: string;
  abteilung_id: AbteilungId | null;
};
type AntragRow = {
  id: string;
  nummer: string;
  ersteller_id: string;
  ersteller_name: string;
  abteilung_id: AbteilungId;
  anlass: string;
  titel: string;
  beschreibung: string;
  klasse: string;
  datum: string;
  raum: string;
  stunden: string;
  partner: string;
  k_feld: boolean;
  al_kenntnis: boolean;
  status: AntragStatus;
  erstellt_am: string;
  aktualisiert_am: string;
};
type LogRow = {
  id: string;
  zeitpunkt: string;
  aktion: string;
  benutzer_id: string;
  benutzer_name: string;
  details: string;
  antrag_id: string | null;
  antrag_nummer: string | null;
};
type NoteRow = {
  id: string;
  empfaenger_id: string;
  titel: string;
  text: string;
  gelesen: boolean;
  erstellt_am: string;
  antrag_id: string | null;
};

async function readState(sql: Sql): Promise<{ state: Persisted; profil: { bezeichnung: string; notiz: string } }> {
  const roles = await sql<RolleRow>`select id, bezeichnung, beschreibung, system_role, permissions from rollen order by bezeichnung`;
  const users = await sql<UserRow>`select id, benutzername, passwort_hash, demo_passwort, vorname, nachname, email, rolle_id, abteilung_id from benutzer`;
  const antraege = await sql<AntragRow>`select * from antraege`;
  const logs = await sql<LogRow>`select * from log_eintraege order by zeitpunkt desc`;
  const notes = await sql<NoteRow>`select * from nachrichten`;
  const meta = await sql<{ seq: number }>`select seq from portal_meta where id = 1`;
  const profilRows = await sql<{ bezeichnung: string; notiz: string }>`select bezeichnung, notiz from datenbank_profil where id = 1`;
  const state: Persisted = {
    roles: roles.map((row) => ({
      id: row.id,
      bezeichnung: row.bezeichnung,
      beschreibung: row.beschreibung,
      systemRole: row.system_role,
      permissions: parseRolePermissions(row.permissions) ?? defaultRolePermissions(row.system_role),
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
      abteilungId: row.abteilung_id,
    })),
    antraege: antraege.map(mapAntrag),
    logs: logs.map(mapLog),
    nachrichten: notes.map(mapNote),
    seq: meta[0]?.seq ?? 1009,
    sessionUserId: null,
  };
  return {
    state,
    profil: profilRows[0] ?? { bezeichnung: "", notiz: "" },
  };
}

function mapAntrag(row: AntragRow): Antrag {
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
    aktualisiertAm: row.aktualisiert_am,
  };
}

function mapLog(row: LogRow): LogEintrag {
  return {
    id: row.id,
    zeitpunkt: row.zeitpunkt,
    aktion: row.aktion,
    benutzerId: row.benutzer_id,
    benutzerName: row.benutzer_name,
    details: row.details,
    antragId: row.antrag_id,
    antragNummer: row.antrag_nummer,
  };
}

function mapNote(row: NoteRow): Nachricht {
  return {
    id: row.id,
    empfaengerId: row.empfaenger_id,
    titel: row.titel,
    text: row.text,
    gelesen: row.gelesen,
    erstelltAm: row.erstellt_am,
    antragId: row.antrag_id,
  };
}

async function writeState(sql: Sql, state: Persisted): Promise<void> {
  await sql`delete from nachrichten`;
  await sql`delete from log_eintraege`;
  await sql`delete from antraege`;
  await sql`delete from benutzer`;
  await sql`delete from rollen`;
  for (const role of state.roles) {
    await sql`insert into rollen (id, bezeichnung, beschreibung, system_role, permissions) values (${role.id}, ${role.bezeichnung}, ${role.beschreibung}, ${role.systemRole}, ${JSON.stringify(role.permissions)}::jsonb)`;
  }
  for (const user of state.users) {
    await sql`insert into benutzer (id, benutzername, passwort_hash, demo_passwort, vorname, nachname, email, rolle_id, abteilung_id) values (${user.id}, ${user.benutzername}, ${user.passwort}, ${user.demoPasswort ?? null}, ${user.vorname}, ${user.nachname}, ${user.email}, ${user.rolleId}, ${user.abteilungId})`;
  }
  for (const antrag of state.antraege) {
    await sql`insert into antraege (id, nummer, ersteller_id, ersteller_name, abteilung_id, anlass, titel, beschreibung, klasse, datum, raum, stunden, partner, k_feld, al_kenntnis, status, erstellt_am, aktualisiert_am) values (${antrag.id}, ${antrag.nummer}, ${antrag.erstellerId}, ${antrag.erstellerName}, ${antrag.abteilungId}, ${antrag.anlass}, ${antrag.titel}, ${antrag.beschreibung}, ${antrag.klasse}, ${antrag.datum}, ${antrag.raum}, ${antrag.stunden}, ${antrag.partner}, ${antrag.kFeld}, ${antrag.alKenntnis}, ${antrag.status}, ${antrag.erstelltAm}, ${antrag.aktualisiertAm})`;
  }
  for (const log of state.logs) {
    await sql`insert into log_eintraege (id, zeitpunkt, aktion, benutzer_id, benutzer_name, details, antrag_id, antrag_nummer) values (${log.id}, ${log.zeitpunkt}, ${log.aktion}, ${log.benutzerId}, ${log.benutzerName}, ${log.details}, ${log.antragId}, ${log.antragNummer})`;
  }
  for (const note of state.nachrichten) {
    await sql`insert into nachrichten (id, empfaenger_id, titel, text, gelesen, erstellt_am, antrag_id) values (${note.id}, ${note.empfaengerId}, ${note.titel}, ${note.text}, ${note.gelesen}, ${note.erstelltAm}, ${note.antragId})`;
  }
  await sql`insert into portal_meta (id, seq) values (1, ${state.seq}) on conflict (id) do update set seq = excluded.seq`;
}

function present(state: Persisted, userId: string | null, profil: { bezeichnung: string; notiz: string }): Snap {
  const directory: LoginCard[] = state.users
    .filter((user) => user.demoPasswort)
    .map((user) => ({
      benutzername: user.benutzername,
      passwort: user.demoPasswort ?? "",
      vorname: user.vorname,
      nachname: user.nachname,
      rolle: state.roles.find((role) => role.id === user.rolleId)?.bezeichnung ?? "",
      abteilungId: user.abteilungId,
    }));
  const dbBase: DbInfo = {
    quelle: "eigene",
    bezeichnung: profil.bezeichnung,
    notiz: profil.notiz,
    tabellen: [
      { name: "Rollen", zeilen: state.roles.length },
      { name: "Benutzer", zeilen: state.users.length },
      { name: "Anträge", zeilen: state.antraege.length },
      { name: "Protokoll", zeilen: state.logs.length },
      { name: "Nachrichten", zeilen: state.nachrichten.length },
    ],
  };
  if (!userId) {
    return { session: { ...empty(), sessionUserId: null }, directory, db: null };
  }
  const user = state.users.find((item) => item.id === userId);
  const role = user ? state.roles.find((item) => item.id === user.rolleId) : undefined;
  if (!user || !role) {
    return { session: { ...empty(), sessionUserId: null }, directory, db: null };
  }
  const strip = (item: Benutzer): Benutzer => ({ ...item, passwort: "", demoPasswort: null });
  const admin = role.systemRole === "admin";
  const session: Persisted = {
    users: admin ? state.users.map(strip) : [strip(user)],
    roles: state.roles,
    antraege: state.antraege.filter(
      (antrag) =>
        (antrag.status !== "entwurf" || role.permissions.pages.drafts) &&
        canView(user, role, antrag),
    ),
    nachrichten: role.permissions.pages.inbox
      ? state.nachrichten.filter((item) => item.empfaengerId === user.id)
      : [],
    logs: role.permissions.pages.logs ? state.logs : [],
    seq: state.seq,
    sessionUserId: user.id,
  };
  return { session, directory, db: admin ? dbBase : null };
}

async function loadLocked(sql: Sql, userId: string | null): Promise<{ state: Persisted; profil: { bezeichnung: string; notiz: string }; snap: Snap }> {
  await sql`select pg_advisory_xact_lock(420042)`;
  const { state: initialState, profil } = await readState(sql);
  let state = initialState;
  if (state.roles.length === 0) {
    state = await buildSeed();
    await writeState(sql, state);
  }
  state.sessionUserId = userId;
  return { state, profil, snap: present(state, userId, profil) };
}

export async function loadPortal(): Promise<Snap> {
  const userId = currentUserId();
  return withDbTransaction(async (sql) => {
    const loaded = await loadLocked(sql, userId);
    return loaded.snap;
  });
}

export async function login(benutzername: string, passwort: string): Promise<LoginOk | Fail> {
  const name = benutzername.trim().toLowerCase();
  return withDbTransaction(async (sql) => {
    const loaded = await loadLocked(sql, null);
    const user = loaded.state.users.find((item) => item.benutzername.toLowerCase() === name);
    if (!user || !(await verifyPassword(passwort, user.passwort))) {
      return fail("Benutzername oder Passwort ist falsch.");
    }
    const role = loaded.state.roles.find((item) => item.id === user.rolleId);
    if (!role) return fail("Dem Benutzer ist keine gültige Rolle zugeordnet.");
    const next = engine.recordLogin({ ...loaded.state, sessionUserId: user.id }, user);
    await writeState(sql, next);
    writeSession(user.id);
    return {
      ok: true as const,
      to: homeFor(role),
      snap: present(next, user.id, loaded.profil),
    };
  });
}

export async function logout(): Promise<OkSnap> {
  clearSession();
  return withDbTransaction(async (sql) => {
    const loaded = await loadLocked(sql, null);
    return { ok: true, snap: loaded.snap };
  });
}

export async function resetDemo(): Promise<OkSnap | Fail> {
  const userId = currentUserId();
  return withDbTransaction(async (sql) => {
    const loaded = await loadLocked(sql, userId);
    const actor = loaded.state.users.find((item) => item.id === userId);
    const role = actor ? loaded.state.roles.find((item) => item.id === actor.rolleId) : undefined;
    if (!actor || role?.systemRole !== "admin") return fail("Nur die Administration kann die Demodaten zurücksetzen.");
    const seed = await buildSeed();
    await writeState(sql, seed);
    clearSession();
    return { ok: true, snap: present(seed, null, loaded.profil) };
  });
}

async function mutate(change: (state: Persisted) => engine.Out<engine.Result> | Persisted): Promise<OkSnap | Fail> {
  const userId = currentUserId();
  if (!userId) return fail("Nicht angemeldet.");
  const committed = await withDbTransaction(async (sql) => {
    const loaded = await loadLocked(sql, userId);
    const changed = change(loaded.state);
    const next = "result" in changed ? changed.state : changed;
    const result = "result" in changed ? changed.result : ({ ok: true } as const);
    if (!result.ok) return { response: result, outboxIds: [] };
    await writeState(sql, next);
    const settings = await readUntisSettings(sql);
    await recordUntisPreview(sql, loaded.state, next, settings);
    const outboxIds = await enqueueUntisNotifications(sql, loaded.state, next, settings);
    return {
      response: { ok: true as const, snap: present(next, userId, loaded.profil) },
      outboxIds,
    };
  });
  if (!committed.response.ok) return committed.response;
  const notificationWarning = await dispatchUntisNotifications(committed.outboxIds);
  return { ...committed.response, ...(notificationWarning ? { notificationWarning } : {}) };
}

export async function saveUser(input: UserInput, id?: string): Promise<OkSnap | Fail> {
  const plain = input.passwort.trim();
  if (plain && plain.length < 4) return fail("Das Passwort braucht mindestens 4 Zeichen.");
  if (!id && plain.length < 4) return fail("Das Passwort braucht mindestens 4 Zeichen.");
  const passwort = plain ? await hashPassword(plain) : "";
  return mutate((state) => engine.saveUser(state, { ...input, passwort }, id));
}

export function deleteUser(id: string) {
  return mutate((state) => engine.deleteUser(state, id));
}

export function saveRole(
  input: { bezeichnung: string; beschreibung: string; permissions: RolePermissions },
  id?: string,
) {
  return mutate((state) => engine.saveRole(state, input, id));
}

export function deleteRole(id: string) {
  return mutate((state) => engine.deleteRole(state, id));
}

export async function createEntwurf(abteilungId: AbteilungId): Promise<DraftOk | Fail> {
  const userId = currentUserId();
  if (!userId) return fail("Nicht angemeldet.");
  return withDbTransaction(async (sql) => {
    const loaded = await loadLocked(sql, userId);
    const changed = engine.createEntwurf(loaded.state, abteilungId);
    if (!changed.result.ok) return changed.result;
    await writeState(sql, changed.state);
    return { ok: true, id: changed.result.id, snap: present(changed.state, userId, loaded.profil) };
  });
}

export function updateEntwurf(id: string, patch: AntragForm) {
  return mutate((state) => engine.updateEntwurf(state, id, patch));
}

export function deleteEntwurf(id: string) {
  return mutate((state) => engine.deleteEntwurf(state, id));
}

export function submitEntwurf(id: string) {
  return mutate((state) => engine.submitEntwurf(state, id));
}

export function withdraw(id: string, bemerkung: string) {
  return mutate((state) => engine.withdraw(state, id, bemerkung));
}

export function setKFeld(id: string, kFeld: boolean) {
  return mutate((state) => engine.setKFeld(state, id, kFeld));
}

export function signAl(id: string, bemerkung: string, kFeld: boolean) {
  return mutate((state) => engine.signAl(state, id, bemerkung, kFeld));
}

export function reroute(id: string, abteilungId: AbteilungId, bemerkung: string) {
  return mutate((state) => engine.reroute(state, id, abteilungId, bemerkung));
}

export function signSsl(id: string, bemerkung: string) {
  return mutate((state) => engine.signSsl(state, id, bemerkung));
}

export function approve(id: string, bemerkung: string) {
  return mutate((state) => engine.approve(state, id, bemerkung));
}

export function reject(id: string, bemerkung: string) {
  return mutate((state) => engine.reject(state, id, bemerkung));
}

export function signSek(id: string, bemerkung: string) {
  return mutate((state) => engine.signSek(state, id, bemerkung));
}

export function rollback(id: string, bemerkung: string) {
  return mutate((state) => engine.rollback(state, id, bemerkung));
}

export function kenntnis(id: string) {
  return mutate((state) => engine.kenntnis(state, id));
}

export function markGelesen(id: string) {
  return mutate((state) => engine.markGelesen(state, id));
}

export function markAllGelesen() {
  return mutate((state) => engine.markAllGelesen(state));
}

export async function saveDatabase(bezeichnung: string, notiz: string): Promise<OkSnap | Fail> {
  const name = bezeichnung.trim().slice(0, 80);
  const note = notiz.trim().slice(0, 280);
  if (name.length < 2) return fail("Bitte einen Anzeigenamen für den Datenbestand eintragen.");
  const userId = currentUserId();
  if (!userId) return fail("Nicht angemeldet.");
  return withDbTransaction(async (sql) => {
    const loaded = await loadLocked(sql, userId);
    const actor = loaded.state.users.find((item) => item.id === userId);
    const role = actor ? loaded.state.roles.find((item) => item.id === actor.rolleId) : undefined;
    if (role?.systemRole !== "admin") return fail("Nur die Administration darf diese Angaben speichern.");
    await sql`update datenbank_profil set bezeichnung = ${name}, notiz = ${note} where id = 1`;
    return { ok: true as const, snap: present(loaded.state, userId, { bezeichnung: name, notiz: note }) };
  });
}

export async function getUntisNotificationAdminData(): Promise<
  | Fail
  | {
      ok: true;
      settings: UntisNotificationSettingsForm;
      credentialsConfigured: boolean;
      deliveries: UntisDeliverySummary[];
      previews: UntisPreviewSummary[];
    }
> {
  const userId = currentUserId();
  if (!userId) return fail("Nicht angemeldet.");
  return withDbTransaction(async (sql) => {
    if (!(await isCurrentAdmin(sql, userId))) return fail("Nur die Administration darf Untis-Einstellungen ansehen.");
    await sql`
      update untis_notification_outbox
      set status = 'unknown',
        error = coalesce(error, 'Versandstatus nach Unterbrechung unklar. Untis-Posteingang prüfen.'),
        updated_at = now()
      where status = 'sending' and updated_at < now() - interval '2 minutes'
    `;
    const settings = await readUntisSettings(sql);
    const rows = await sql<{
      id: string;
      created_at: string;
      subject: string;
      status: UntisOutboxStatus;
      recipient_count: number | string;
      error: string | null;
    }>`
      select id, created_at::text, subject, status,
        jsonb_array_length(recipient_ids) as recipient_count, error
      from untis_notification_outbox
      order by created_at desc
      limit 30
    `;
    const previewRows = await sql<{
      id: string;
      antrag_id: string;
      created_at: string;
      subject: string;
      content: string;
      recipient_labels: unknown;
      recipient_ids: unknown;
    }>`
      select id, antrag_id, created_at::text, subject, content, recipient_labels, recipient_ids
      from untis_notification_preview_log
      order by created_at desc
      limit 50
    `;
    return {
      ok: true as const,
      settings: untisSettingsToForm(settings),
      credentialsConfigured: Boolean(process.env.UNTIS_PASSWORD?.trim()),
      deliveries: rows.map((row) => ({
        id: row.id,
        createdAt: row.created_at,
        subject: row.subject,
        status: row.status,
        recipientCount: Number(row.recipient_count),
        error: row.error,
      })),
      previews: previewRows.map((row) => ({
        id: row.id,
        antragId: row.antrag_id,
        createdAt: row.created_at,
        subject: row.subject,
        content: row.content,
        recipientLabels: Array.isArray(row.recipient_labels)
          ? row.recipient_labels.filter((label): label is string => typeof label === "string")
          : [],
        recipientUserIds: Array.isArray(row.recipient_ids)
          ? row.recipient_ids.filter(
              (id): id is number => typeof id === "number" && Number.isSafeInteger(id) && id > 0,
            )
          : [],
      })),
    };
  });
}

export async function saveUntisNotificationSettings(
  form: UntisNotificationSettingsForm,
): Promise<{ ok: true } | Fail> {
  let settings: UntisNotificationSettings;
  try {
    settings = untisSettingsFromForm(form);
    if (settings.enabled) {
      untisConfigFromEnv(process.env, {
        tenantId: settings.tenantId,
        schoolYearId: settings.schoolYearId,
      });
    }
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Die Untis-Einstellungen sind ungültig.");
  }

  const userId = currentUserId();
  if (!userId) return fail("Nicht angemeldet.");
  return withDbTransaction(async (sql) => {
    if (!(await isCurrentAdmin(sql, userId))) return fail("Nur die Administration darf Untis-Einstellungen ändern.");
    await sql`
      update untis_notification_settings
      set tenant_id = ${settings.tenantId},
        school_year_id = ${settings.schoolYearId},
        enabled = ${settings.enabled},
        recipients = ${JSON.stringify(settings.recipients)}::jsonb,
        updated_at = now()
      where id = 1
    `;
    return { ok: true as const };
  });
}

export async function retryUntisNotification(
  id: string,
  confirmNoDelivery: boolean,
): Promise<{ ok: true; notificationWarning?: string } | Fail> {
  const userId = currentUserId();
  if (!userId) return fail("Nicht angemeldet.");
  const claim = await withDbTransaction(async (sql) => {
    if (!(await isCurrentAdmin(sql, userId))) {
      return { ok: false as const, error: "Nur die Administration darf Untis-Nachrichten erneut versuchen." };
    }
    const rows = await sql<{ id: string }>`
      update untis_notification_outbox
      set status = 'pending', error = null, updated_at = now()
      where id = ${id}
        and (status = 'pending' or status = 'failed' or (status = 'unknown' and ${confirmNoDelivery}))
      returning id
    `;
    return rows[0]
      ? { ok: true as const, id: rows[0].id }
      : { ok: false as const, error: "Diese Nachricht ist nicht erneut versendbar." };
  });
  if (!claim.ok) return fail(claim.error);
  const notificationWarning = await dispatchUntisNotification(claim.id);
  if (notificationWarning) return { ok: true, notificationWarning };
  const rows = await withDbTransaction(async (sql) =>
    sql<{ status: UntisOutboxStatus }>`
      select status from untis_notification_outbox where id = ${claim.id}
    `,
  );
  return rows[0]?.status === "sent"
    ? { ok: true }
    : {
        ok: true,
        notificationWarning: "Der Versand läuft noch oder konnte nicht bestätigt werden. Den Status in der Administration prüfen.",
      };
}

export async function sendUntisManualTest(
  message: UntisManualMessage,
): Promise<Fail | { ok: true; numberOfRecipients: number; logoutWarning?: string }> {
  const userId = currentUserId();
  if (!userId) return fail("Nicht angemeldet.");

  const settings = await withDbTransaction(async (sql) => {
    if (!(await isCurrentAdmin(sql, userId))) return null;
    return readUntisSettings(sql);
  });
  if (!settings) return fail("Nur die Administration darf Untis-Testnachrichten senden.");

  try {
    const config = untisConfigFromEnv(process.env, {
      tenantId: settings.tenantId,
      schoolYearId: settings.schoolYearId,
    });
    const result = await sendUntisMessage(message, config);
    return { ok: true, ...result };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Der Untis-Versand ist fehlgeschlagen.");
  }
}
