import {
  type AbteilungId,
  type Antrag,
  type AntragForm,
  type Benutzer,
  type Persisted,
  type Rolle,
  type UserInput,
  abteilungOf,
  capabilities,
  canCreateAntrag,
  parseRolePermissions,
  fullName,
  validateForm,
} from "@/lib/domain";

export type Err = { ok: false; error: string };
export type Ok = { ok: true };
export type Result = Ok | Err;

const ok = (): Ok => ({ ok: true });
const err = (error: string): Err => ({ ok: false, error });

export type Out<T> = { state: Persisted; result: T };

function done<T>(state: Persisted, result: T): Out<T> {
  return { state, result };
}

function nid(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

function detail(base: string, bemerkung: string): string {
  const note = bemerkung.trim();
  return note ? `${base} Bemerkung: ${note}` : base;
}

function actorOf(s: Persisted): { user: Benutzer; role: Rolle } | null {
  if (!s.sessionUserId) return null;
  const user = s.users.find((item) => item.id === s.sessionUserId);
  if (!user) return null;
  const role = s.roles.find((item) => item.id === user.rolleId);
  if (!role) return null;
  return { user, role };
}

function byRole(s: Persisted, sys: Rolle["systemRole"], abteilungId?: AbteilungId): Benutzer[] {
  return s.users.filter((user) => {
    const role = s.roles.find((item) => item.id === user.rolleId);
    if (!role || role.systemRole !== sys) return false;
    if (abteilungId && user.abteilungId !== abteilungId) return false;
    return true;
  });
}

function makeLog(
  user: Benutzer,
  aktion: string,
  details: string,
  antrag?: Pick<Antrag, "id" | "nummer"> | null,
) {
  return {
    id: nid("l"),
    zeitpunkt: nowIso(),
    aktion,
    benutzerId: user.id,
    benutzerName: fullName(user),
    details,
    antragId: antrag?.id ?? null,
    antragNummer: antrag?.nummer ?? null,
  };
}

function makeNotes(users: Benutzer[], titel: string, text: string, antragId: string | null) {
  const erstelltAm = nowIso();
  return users.map((user) => ({
    id: nid("m"),
    empfaengerId: user.id,
    titel,
    text,
    gelesen: false,
    erstelltAm,
    antragId,
  }));
}

export function recordLogin(state: Persisted, user: Benutzer): Persisted {
  const entry = makeLog(user, "Anmeldung", `${fullName(user)} hat sich angemeldet.`);
  return { ...state, logs: [entry, ...state.logs] };
}

export function saveUser(s: Persisted, input: UserInput, id?: string): Out<Result> {
  const ctx = actorOf(s);
  if (!ctx || ctx.role.systemRole !== "admin") return done(s, err("Nur die Administration darf Benutzer speichern."));
  const benutzername = input.benutzername.trim().toLowerCase();
  const vorname = input.vorname.trim();
  const nachname = input.nachname.trim();
  const email = input.email.trim();
  if (!/^[a-z0-9.]{3,32}$/.test(benutzername)) {
    return done(s, err("Der Benutzername darf nur Kleinbuchstaben, Zahlen und Punkte enthalten (mindestens 3 Zeichen)."));
  }
  if (!vorname || !nachname) return done(s, err("Vorname und Nachname sind Pflicht."));
  if (!email.includes("@")) return done(s, err("Bitte eine gültige E-Mail angeben."));
  const role = s.roles.find((item) => item.id === input.rolleId);
  if (!role) return done(s, err("Bitte eine Rolle wählen."));
  const departmentRequired =
    role.systemRole === "al" || role.permissions.viewScope === "department";
  const hasDepartmentField = departmentRequired || role.systemRole === "lehrer";
  if (departmentRequired && !input.abteilungId) {
    return done(s, err("Für diese Rolle muss eine Abteilung ausgewählt werden."));
  }
  const taken = s.users.some((item) => item.benutzername.toLowerCase() === benutzername && item.id !== id);
  if (taken) return done(s, err("Diesen Benutzernamen gibt es schon."));
  if (id) {
    const current = s.users.find((item) => item.id === id);
    if (!current) return done(s, err("Benutzer nicht gefunden."));
    const nextPassword = input.passwort.trim();
    const passwort = nextPassword || current.passwort;
    if (passwort.length < 4) return done(s, err("Das Passwort braucht mindestens 4 Zeichen."));
    const adminRole = s.roles.find((item) => item.systemRole === "admin");
    if (
      adminRole &&
      current.rolleId === adminRole.id &&
      input.rolleId !== adminRole.id &&
      s.users.filter((item) => item.rolleId === adminRole.id).length <= 1
    ) {
      return done(s, err("Der letzte Administrator kann die Rolle nicht abgeben."));
    }
    const next: Benutzer = {
      ...current,
      benutzername,
      passwort,
      vorname,
      nachname,
      email,
      rolleId: role.id,
      abteilungId: hasDepartmentField ? input.abteilungId : null,
      demoPasswort: nextPassword ? null : (current.demoPasswort ?? null),
    };
    const entry = makeLog(ctx.user, "Benutzer geändert", `${fullName(next)} (${next.benutzername}) wurde gespeichert.`);
    return done(
      { ...s, users: s.users.map((item) => (item.id === id ? next : item)), logs: [entry, ...s.logs] },
      ok(),
    );
  }
  if (input.passwort.trim().length < 4) return done(s, err("Das Passwort braucht mindestens 4 Zeichen."));
  const next: Benutzer = {
    id: nid("u"),
    benutzername,
    passwort: input.passwort.trim(),
    vorname,
    nachname,
    email,
    rolleId: role.id,
    abteilungId: hasDepartmentField ? input.abteilungId : null,
    demoPasswort: null,
  };
  const entry = makeLog(ctx.user, "Benutzer angelegt", `${fullName(next)} (${next.benutzername}) wurde angelegt.`);
  return done({ ...s, users: [...s.users, next], logs: [entry, ...s.logs] }, ok());
}

export function deleteUser(s: Persisted, id: string): Out<Result> {
  const ctx = actorOf(s);
  if (!ctx || ctx.role.systemRole !== "admin") return done(s, err("Nur die Administration darf Benutzer löschen."));
  if (ctx.user.id === id) return done(s, err("Sie können sich nicht selbst löschen."));
  const user = s.users.find((item) => item.id === id);
  if (!user) return done(s, err("Benutzer nicht gefunden."));
  const adminRole = s.roles.find((item) => item.systemRole === "admin");
  if (adminRole && user.rolleId === adminRole.id) {
    const admins = s.users.filter((item) => item.rolleId === adminRole.id);
    if (admins.length <= 1) return done(s, err("Der letzte Administrator kann nicht gelöscht werden."));
  }
  const running = s.antraege.some(
    (item) =>
      item.erstellerId === id && !["entwurf", "abgeschlossen", "archiviert", "zurueckgezogen"].includes(item.status),
  );
  if (running) return done(s, err("Dieser Benutzer hat noch laufende Anträge."));
  const entry = makeLog(ctx.user, "Benutzer gelöscht", `${fullName(user)} (${user.benutzername}) wurde entfernt.`);
  return done(
    {
      ...s,
      users: s.users.filter((item) => item.id !== id),
      antraege: s.antraege.filter((item) => !(item.erstellerId === id && item.status === "entwurf")),
      nachrichten: s.nachrichten.filter((item) => item.empfaengerId !== id),
      logs: [entry, ...s.logs],
    },
    ok(),
  );
}

export function saveRole(
  s: Persisted,
  input: { bezeichnung: string; beschreibung: string; permissions: unknown },
  id?: string,
): Out<Result> {
  const ctx = actorOf(s);
  if (!ctx || ctx.role.systemRole !== "admin") return done(s, err("Nur die Administration darf Rollen speichern."));
  const bezeichnung = input.bezeichnung.trim();
  const beschreibung = input.beschreibung.trim();
  if (bezeichnung.length < 2) return done(s, err("Bitte eine Bezeichnung angeben."));
  const existingRole = id ? s.roles.find((item) => item.id === id) : undefined;
  if (id && !existingRole) return done(s, err("Rolle nicht gefunden."));
  const permissions = parseRolePermissions(input.permissions);
  if (!permissions) return done(s, err("Bitte gültige Rollenrechte auswählen."));
  const lockedAdmin = existingRole?.systemRole === "admin";
  if (!lockedAdmin && (
    !permissions.pages.inbox &&
    !permissions.pages.applications &&
    !permissions.pages.drafts &&
    !permissions.pages.own &&
    !permissions.pages.logs
  )) {
    return done(s, err("Mindestens eine Anwendungsseite muss erlaubt sein."));
  }
  if (!lockedAdmin && permissions.createAntrag && !permissions.pages.drafts) {
    return done(s, err("Zum Erstellen von Anträgen muss auch die Entwürfe-Seite erlaubt sein."));
  }
  if (!lockedAdmin && permissions.createAntrag && permissions.viewScope === "none") {
    return done(s, err("Zum Erstellen von Anträgen muss die Rolle auch Anträge sehen dürfen."));
  }
  const taken = s.roles.some((item) => item.bezeichnung.toLowerCase() === bezeichnung.toLowerCase() && item.id !== id);
  if (taken) return done(s, err("Diese Bezeichnung gibt es schon."));
  if (id) {
    const current = existingRole;
    if (!current) return done(s, err("Rolle nicht gefunden."));
    const next = {
      ...current,
      bezeichnung,
      beschreibung,
      permissions: current.systemRole === "admin" ? current.permissions : permissions,
    };
    const entry = makeLog(ctx.user, "Rolle geändert", `Rolle „${bezeichnung}“ wurde gespeichert.`);
    return done(
      { ...s, roles: s.roles.map((item) => (item.id === id ? next : item)), logs: [entry, ...s.logs] },
      ok(),
    );
  }
  const next: Rolle = { id: nid("r"), bezeichnung, beschreibung, systemRole: null, permissions };
  const entry = makeLog(
    ctx.user,
    "Rolle angelegt",
    `Rolle „${bezeichnung}“ wurde angelegt.`,
  );
  return done({ ...s, roles: [...s.roles, next], logs: [entry, ...s.logs] }, ok());
}

export function deleteRole(s: Persisted, id: string): Out<Result> {
  const ctx = actorOf(s);
  if (!ctx || ctx.role.systemRole !== "admin") return done(s, err("Nur die Administration darf Rollen löschen."));
  const role = s.roles.find((item) => item.id === id);
  if (!role) return done(s, err("Rolle nicht gefunden."));
  if (role.systemRole) return done(s, err("Systemrollen können nicht gelöscht werden."));
  if (s.users.some((item) => item.rolleId === id)) return done(s, err("Die Rolle ist noch Benutzern zugeordnet."));
  const entry = makeLog(ctx.user, "Rolle gelöscht", `Rolle „${role.bezeichnung}“ wurde entfernt.`);
  return done({ ...s, roles: s.roles.filter((item) => item.id !== id), logs: [entry, ...s.logs] }, ok());
}

export function createEntwurf(s: Persisted, abteilungId: AbteilungId): Out<{ ok: true; id: string } | Err> {
  const ctx = actorOf(s);
  if (!ctx) return done(s, err("Nicht angemeldet."));
  if (!canCreateAntrag(ctx.role)) {
    return done(s, err("Mit dieser Rolle können Sie keine Anträge stellen."));
  }
  const id = nid("a");
  const nummer = `A-${s.seq}`;
  const stamp = nowIso();
  const draft: Antrag = {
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
    aktualisiertAm: stamp,
  };
  const entry = makeLog(ctx.user, "Entwurf angelegt", `Entwurf ${nummer} für ${abteilungOf(abteilungId).kuerzel} angelegt.`, draft);
  return done(
    { ...s, antraege: [draft, ...s.antraege], seq: s.seq + 1, logs: [entry, ...s.logs] },
    { ok: true, id },
  );
}

export function updateEntwurf(s: Persisted, id: string, patch: AntragForm): Out<Result> {
  const ctx = actorOf(s);
  const antrag = s.antraege.find((item) => item.id === id);
  if (!ctx || !antrag) return done(s, err("Entwurf nicht gefunden."));
  if (!capabilities(ctx.user, ctx.role, antrag).editDraft) return done(s, err("Dieser Entwurf kann nicht gespeichert werden."));
  const next: Antrag = { ...antrag, ...patch, aktualisiertAm: nowIso() };
  const entry = makeLog(ctx.user, "Entwurf gespeichert", `Entwurf ${antrag.nummer} wurde zwischengespeichert.`, antrag);
  return done(
    { ...s, antraege: s.antraege.map((item) => (item.id === id ? next : item)), logs: [entry, ...s.logs] },
    ok(),
  );
}

export function deleteEntwurf(s: Persisted, id: string): Out<Result> {
  const ctx = actorOf(s);
  const antrag = s.antraege.find((item) => item.id === id);
  if (!ctx || !antrag) return done(s, err("Entwurf nicht gefunden."));
  if (!capabilities(ctx.user, ctx.role, antrag).editDraft) return done(s, err("Dieser Entwurf kann nicht gelöscht werden."));
  const entry = makeLog(ctx.user, "Entwurf gelöscht", `Entwurf ${antrag.nummer} wurde gelöscht.`, antrag);
  return done(
    { ...s, antraege: s.antraege.filter((item) => item.id !== id), logs: [entry, ...s.logs] },
    ok(),
  );
}

export function submitEntwurf(s: Persisted, id: string): Out<Result> {
  const ctx = actorOf(s);
  const antrag = s.antraege.find((item) => item.id === id);
  if (!ctx || !antrag) return done(s, err("Entwurf nicht gefunden."));
  if (!capabilities(ctx.user, ctx.role, antrag).editDraft) return done(s, err("Dieser Entwurf kann nicht abgeschickt werden."));
  const problem = validateForm(antrag);
  if (problem) return done(s, err(problem));
  const leaders = byRole(s, "al", antrag.abteilungId);
  if (leaders.length === 0) return done(s, err("Für diese Abteilung ist kein Abteilungsleiter hinterlegt."));
  const stamp = nowIso();
  const next: Antrag = { ...antrag, status: "beim_al", aktualisiertAm: stamp };
  const dept = abteilungOf(antrag.abteilungId).kuerzel;
  const entry = makeLog(ctx.user, "Antrag eingereicht", `${antrag.nummer} an die Abteilung ${dept} geschickt.`, antrag);
  const notes = [
    ...makeNotes(leaders, `Neuer Antrag ${antrag.nummer}`, `${fullName(ctx.user)} hat „${antrag.titel}“ für ${dept} eingereicht.`, antrag.id),
    ...makeNotes([ctx.user], `Antrag ${antrag.nummer} abgeschickt`, `„${antrag.titel}“ liegt jetzt bei der Abteilungsleitung.`, antrag.id),
  ];
  return done(
    {
      ...s,
      antraege: s.antraege.map((item) => (item.id === id ? next : item)),
      logs: [entry, ...s.logs],
      nachrichten: [...notes, ...s.nachrichten],
    },
    ok(),
  );
}

export function withdraw(s: Persisted, id: string, bemerkung: string): Out<Result> {
  const ctx = actorOf(s);
  const antrag = s.antraege.find((item) => item.id === id);
  if (!ctx || !antrag) return done(s, err("Antrag nicht gefunden."));
  if (!capabilities(ctx.user, ctx.role, antrag).withdraw) {
    return done(s, err("Zurückziehen ist nur möglich, solange die Abteilungsleitung noch nicht abgezeichnet hat."));
  }
  const next: Antrag = { ...antrag, status: "zurueckgezogen", aktualisiertAm: nowIso() };
  const entry = makeLog(ctx.user, "Antrag zurückgezogen", detail(`${antrag.nummer} wurde zurückgezogen.`, bemerkung), antrag);
  const notes = makeNotes(
    byRole(s, "al", antrag.abteilungId),
    `Antrag ${antrag.nummer} zurückgezogen`,
    `${fullName(ctx.user)} hat „${antrag.titel}“ zurückgezogen.`,
    antrag.id,
  );
  return done(
    {
      ...s,
      antraege: s.antraege.map((item) => (item.id === id ? next : item)),
      logs: [entry, ...s.logs],
      nachrichten: [...notes, ...s.nachrichten],
    },
    ok(),
  );
}

export function setKFeld(s: Persisted, id: string, kFeld: boolean): Out<Result> {
  const ctx = actorOf(s);
  const antrag = s.antraege.find((item) => item.id === id);
  if (!ctx || !antrag) return done(s, err("Antrag nicht gefunden."));
  if (!capabilities(ctx.user, ctx.role, antrag).saveK) return done(s, err("Feld K kann hier nicht gespeichert werden."));
  const next: Antrag = { ...antrag, kFeld, aktualisiertAm: nowIso() };
  const entry = makeLog(ctx.user, "Feld K gespeichert", `Feld K bei ${antrag.nummer}: ${kFeld ? "gesetzt" : "nicht gesetzt"}.`, antrag);
  return done(
    { ...s, antraege: s.antraege.map((item) => (item.id === id ? next : item)), logs: [entry, ...s.logs] },
    ok(),
  );
}

export function signAl(s: Persisted, id: string, bemerkung: string, kFeld: boolean): Out<Result> {
  const ctx = actorOf(s);
  const antrag = s.antraege.find((item) => item.id === id);
  if (!ctx || !antrag) return done(s, err("Antrag nicht gefunden."));
  if (!capabilities(ctx.user, ctx.role, antrag).signAl) {
    return done(s, err("Dieser Schritt ist im aktuellen Status nicht möglich."));
  }
  const next: Antrag = { ...antrag, status: "beim_ssl", kFeld, aktualisiertAm: nowIso() };
  const entry = makeLog(
    ctx.user,
    "Vom Abteilungsleiter abgezeichnet",
    detail(`2-fache Bestätigung. Feld K: ${kFeld ? "gesetzt" : "nicht gesetzt"}.`, bemerkung),
    antrag,
  );
  const notes = [
    ...makeNotes(byRole(s, "ssl"), `Antrag ${antrag.nummer} zur Abzeichnung`, `„${antrag.titel}“ wurde von der Abteilungsleitung abgezeichnet.`, antrag.id),
    ...makeNotes(
      s.users.filter((item) => item.id === antrag.erstellerId),
      `Antrag ${antrag.nummer} abgezeichnet`,
      `Die Abteilungsleitung hat „${antrag.titel}“ abgezeichnet. Als Nächstes die stellvertretende Schulleitung.`,
      antrag.id,
    ),
  ];
  if (kFeld) {
    notes.push(
      ...makeNotes(
        byRole(s, "sekretariat"),
        `Feld K bei ${antrag.nummer}`,
        `Beim Antrag „${antrag.titel}“ wurde Feld K neben Untis gesetzt. Bitte vormerken.`,
        antrag.id,
      ),
    );
  }
  return done(
    {
      ...s,
      antraege: s.antraege.map((item) => (item.id === id ? next : item)),
      logs: [entry, ...s.logs],
      nachrichten: [...notes, ...s.nachrichten],
    },
    ok(),
  );
}

export function reroute(s: Persisted, id: string, abteilungId: AbteilungId, bemerkung: string): Out<Result> {
  const ctx = actorOf(s);
  const antrag = s.antraege.find((item) => item.id === id);
  if (!ctx || !antrag) return done(s, err("Antrag nicht gefunden."));
  if (!capabilities(ctx.user, ctx.role, antrag).reroute) return done(s, err("Nur die zuständige Abteilungsleitung kann umleiten."));
  if (abteilungId === antrag.abteilungId) return done(s, err("Der Antrag liegt bereits in dieser Abteilung."));
  const leaders = byRole(s, "al", abteilungId);
  if (leaders.length === 0) return done(s, err("In der Zielabteilung ist kein Abteilungsleiter hinterlegt."));
  const from = abteilungOf(antrag.abteilungId).kuerzel;
  const to = abteilungOf(abteilungId).kuerzel;
  const next: Antrag = { ...antrag, abteilungId, aktualisiertAm: nowIso() };
  const entry = makeLog(ctx.user, "Antrag umgeleitet", detail(`${antrag.nummer} von ${from} nach ${to} umgeleitet.`, bemerkung), antrag);
  const notes = [
    ...makeNotes(leaders, `Umgeleiteter Antrag ${antrag.nummer}`, `„${antrag.titel}“ wurde von ${from} an ${to} gegeben.`, antrag.id),
    ...makeNotes(
      s.users.filter((item) => item.id === antrag.erstellerId),
      `Antrag ${antrag.nummer} umgeleitet`,
      `Ihr Antrag wurde von ${from} nach ${to} umgeleitet.`,
      antrag.id,
    ),
  ];
  return done(
    {
      ...s,
      antraege: s.antraege.map((item) => (item.id === id ? next : item)),
      logs: [entry, ...s.logs],
      nachrichten: [...notes, ...s.nachrichten],
    },
    ok(),
  );
}

export function signSsl(s: Persisted, id: string, bemerkung: string): Out<Result> {
  const ctx = actorOf(s);
  const antrag = s.antraege.find((item) => item.id === id);
  if (!ctx || !antrag) return done(s, err("Antrag nicht gefunden."));
  if (!capabilities(ctx.user, ctx.role, antrag).signSsl) {
    return done(s, err("Dieser Schritt ist im aktuellen Status nicht möglich."));
  }
  const next: Antrag = { ...antrag, status: "beim_sl", aktualisiertAm: nowIso() };
  const entry = makeLog(ctx.user, "Vom stellv. Schulleiter abgezeichnet", detail("2-fache Bestätigung.", bemerkung), antrag);
  const notes = [
    ...makeNotes(byRole(s, "sl"), `Antrag ${antrag.nummer} zur Entscheidung`, `„${antrag.titel}“ wartet auf Genehmigung oder Ablehnung.`, antrag.id),
    ...makeNotes(
      s.users.filter((item) => item.id === antrag.erstellerId),
      `Antrag ${antrag.nummer} bei der Schulleitung`,
      `Die stellvertretende Schulleitung hat „${antrag.titel}“ abgezeichnet.`,
      antrag.id,
    ),
  ];
  return done(
    {
      ...s,
      antraege: s.antraege.map((item) => (item.id === id ? next : item)),
      logs: [entry, ...s.logs],
      nachrichten: [...notes, ...s.nachrichten],
    },
    ok(),
  );
}

export function approve(s: Persisted, id: string, bemerkung: string): Out<Result> {
  const ctx = actorOf(s);
  const antrag = s.antraege.find((item) => item.id === id);
  if (!ctx || !antrag) return done(s, err("Antrag nicht gefunden."));
  if (!capabilities(ctx.user, ctx.role, antrag).approve) {
    return done(s, err("Nur die Schulleitung kann in diesem Status genehmigen."));
  }
  const next: Antrag = { ...antrag, status: "genehmigt", aktualisiertAm: nowIso() };
  const entry = makeLog(ctx.user, "Antrag genehmigt", detail(`${antrag.nummer} genehmigt.`, bemerkung), antrag);
  const kText = antrag.kFeld ? " Feld K ist gesetzt, bitte neben Untis berücksichtigen." : "";
  const notes = [
    ...makeNotes(
      byRole(s, "sekretariat"),
      `Antrag ${antrag.nummer} genehmigt`,
      `„${antrag.titel}“ wurde genehmigt und wartet auf Ihre Abzeichnung.${kText}`,
      antrag.id,
    ),
    ...makeNotes(
      s.users.filter((item) => item.id === antrag.erstellerId),
      `Antrag ${antrag.nummer} genehmigt`,
      `Die Schulleitung hat „${antrag.titel}“ genehmigt. Das Sekretariat zeichnet noch ab.`,
      antrag.id,
    ),
  ];
  return done(
    {
      ...s,
      antraege: s.antraege.map((item) => (item.id === id ? next : item)),
      logs: [entry, ...s.logs],
      nachrichten: [...notes, ...s.nachrichten],
    },
    ok(),
  );
}

export function reject(s: Persisted, id: string, bemerkung: string): Out<Result> {
  const ctx = actorOf(s);
  const antrag = s.antraege.find((item) => item.id === id);
  if (!ctx || !antrag) return done(s, err("Antrag nicht gefunden."));
  if (!capabilities(ctx.user, ctx.role, antrag).reject) {
    return done(s, err("Nur die Schulleitung kann in diesem Status ablehnen."));
  }
  const next: Antrag = { ...antrag, status: "abgelehnt", alKenntnis: false, aktualisiertAm: nowIso() };
  const entry = makeLog(
    ctx.user,
    "Antrag abgelehnt",
    detail(`${antrag.nummer} abgelehnt. Abteilungsleitung zur Kenntnisnahme gebeten.`, bemerkung),
    antrag,
  );
  const notes = [
    ...makeNotes(
      byRole(s, "al", antrag.abteilungId),
      `Ablehnung ${antrag.nummer} – Kenntnisnahme`,
      `Die Schulleitung hat „${antrag.titel}“ abgelehnt. Bitte die Kenntnisnahme am Antrag bestätigen.`,
      antrag.id,
    ),
    ...makeNotes(
      byRole(s, "sekretariat"),
      `Abgelehnter Antrag ${antrag.nummer}`,
      `„${antrag.titel}“ wurde abgelehnt und wartet auf die Abzeichnung des Sekretariats.`,
      antrag.id,
    ),
    ...makeNotes(
      s.users.filter((item) => item.id === antrag.erstellerId),
      `Antrag ${antrag.nummer} abgelehnt`,
      `Die Schulleitung hat „${antrag.titel}“ abgelehnt.`,
      antrag.id,
    ),
  ];
  return done(
    {
      ...s,
      antraege: s.antraege.map((item) => (item.id === id ? next : item)),
      logs: [entry, ...s.logs],
      nachrichten: [...notes, ...s.nachrichten],
    },
    ok(),
  );
}

export function signSek(s: Persisted, id: string, bemerkung: string): Out<Result> {
  const ctx = actorOf(s);
  const antrag = s.antraege.find((item) => item.id === id);
  if (!ctx || !antrag) return done(s, err("Antrag nicht gefunden."));
  if (!capabilities(ctx.user, ctx.role, antrag).signSek) {
    return done(s, err("Das Sekretariat kann diesen Antrag gerade nicht abzeichnen."));
  }
  const approved = antrag.status === "genehmigt";
  const next: Antrag = { ...antrag, status: approved ? "abgeschlossen" : "archiviert", aktualisiertAm: nowIso() };
  const entry = makeLog(
    ctx.user,
    "Vom Sekretariat abgezeichnet",
    detail(
      approved ? "Doppelte Abzeichnung. Antrag abgeschlossen." : "Doppelte Abzeichnung nach Ablehnung. Antrag archiviert.",
      bemerkung,
    ),
    antrag,
  );
  const notes = makeNotes(
    s.users.filter((item) => item.id === antrag.erstellerId),
    approved ? `Antrag ${antrag.nummer} abgeschlossen` : `Antrag ${antrag.nummer} archiviert`,
    approved
      ? `Das Sekretariat hat „${antrag.titel}“ abgezeichnet. Der Vorgang ist abgeschlossen.`
      : `Das Sekretariat hat die Ablehnung von „${antrag.titel}“ abgezeichnet. Der Vorgang ist archiviert.`,
    antrag.id,
  );
  return done(
    {
      ...s,
      antraege: s.antraege.map((item) => (item.id === id ? next : item)),
      logs: [entry, ...s.logs],
      nachrichten: [...notes, ...s.nachrichten],
    },
    ok(),
  );
}

export function rollback(s: Persisted, id: string, bemerkung: string): Out<Result> {
  const ctx = actorOf(s);
  const antrag = s.antraege.find((item) => item.id === id);
  if (!ctx || !antrag) return done(s, err("Antrag nicht gefunden."));
  const caps = capabilities(ctx.user, ctx.role, antrag);
  let status: Antrag["status"] | null = null;
  let aktion = "";
  let text = "";
  let recipients: Benutzer[] = [];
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
  } else {
    return done(s, err("Eine Rückabwicklung ist in diesem Status nicht möglich."));
  }
  const next: Antrag = { ...antrag, status, aktualisiertAm: nowIso() };
  const entry = makeLog(ctx.user, aktion, detail(text, bemerkung), antrag);
  const notes = makeNotes(recipients, `${aktion}: ${antrag.nummer}`, text, antrag.id);
  return done(
    {
      ...s,
      antraege: s.antraege.map((item) => (item.id === id ? next : item)),
      logs: [entry, ...s.logs],
      nachrichten: [...notes, ...s.nachrichten],
    },
    ok(),
  );
}

export function kenntnis(s: Persisted, id: string): Out<Result> {
  const ctx = actorOf(s);
  const antrag = s.antraege.find((item) => item.id === id);
  if (!ctx || !antrag) return done(s, err("Antrag nicht gefunden."));
  if (!capabilities(ctx.user, ctx.role, antrag).kenntnis) return done(s, err("Keine Kenntnisnahme nötig."));
  const next: Antrag = { ...antrag, alKenntnis: true, aktualisiertAm: nowIso() };
  const entry = makeLog(ctx.user, "Kenntnisnahme Abteilungsleiter", `Ablehnung von ${antrag.nummer} zur Kenntnis genommen.`, antrag);
  const notes = makeNotes(
    s.users.filter((item) => item.id === antrag.erstellerId),
    `Kenntnisnahme zu ${antrag.nummer}`,
    `Die Abteilungsleitung hat die Ablehnung von „${antrag.titel}“ bestätigt.`,
    antrag.id,
  );
  return done(
    {
      ...s,
      antraege: s.antraege.map((item) => (item.id === id ? next : item)),
      logs: [entry, ...s.logs],
      nachrichten: [...notes, ...s.nachrichten],
    },
    ok(),
  );
}

export function markGelesen(s: Persisted, id: string): Persisted {
  const userId = s.sessionUserId;
  return {
    ...s,
    nachrichten: s.nachrichten.map((item) =>
      item.id === id && item.empfaengerId === userId ? { ...item, gelesen: true } : item,
    ),
  };
}

export function markAllGelesen(s: Persisted): Persisted {
  const userId = s.sessionUserId;
  return {
    ...s,
    nachrichten: s.nachrichten.map((item) => (item.empfaengerId === userId ? { ...item, gelesen: true } : item)),
  };
}
