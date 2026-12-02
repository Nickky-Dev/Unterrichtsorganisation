export type AbteilungId = "emt" | "ipt" | "bbwq";

export type SystemRole = "admin" | "lehrer" | "al" | "ssl" | "sl" | "sekretariat";

export type AppPath =
  | "/posteingang"
  | "/antraege"
  | "/admin/benutzer"
  | "/eigene"
  | "/entwuerfe"
  | "/log";

export type AntragStatus =
  | "entwurf"
  | "beim_al"
  | "beim_ssl"
  | "beim_sl"
  | "genehmigt"
  | "abgelehnt"
  | "abgeschlossen"
  | "zurueckgezogen"
  | "archiviert"
  | "rueck_ssl"
  | "rueck_al";

export interface Abteilung {
  id: AbteilungId;
  kuerzel: string;
  name: string;
  hinweis: string;
}

export interface Rolle {
  id: string;
  bezeichnung: string;
  beschreibung: string;
  systemRole: SystemRole | null;
  permissions: RolePermissions;
}

export interface Benutzer {
  id: string;
  benutzername: string;
  passwort: string;
  vorname: string;
  nachname: string;
  email: string;
  rolleId: string;
  abteilungId: AbteilungId | null;
  demoPasswort?: string | null;
}

export interface AntragForm {
  anlass: string;
  titel: string;
  beschreibung: string;
  klasse: string;
  datum: string;
  raum: string;
  stunden: string;
  partner: string;
}

export interface Antrag extends AntragForm {
  id: string;
  nummer: string;
  erstellerId: string;
  erstellerName: string;
  abteilungId: AbteilungId;
  kFeld: boolean;
  alKenntnis: boolean;
  status: AntragStatus;
  erstelltAm: string;
  aktualisiertAm: string;
}

export interface LogEintrag {
  id: string;
  zeitpunkt: string;
  aktion: string;
  benutzerId: string;
  benutzerName: string;
  details: string;
  antragId: string | null;
  antragNummer: string | null;
}

export interface Nachricht {
  id: string;
  empfaengerId: string;
  titel: string;
  text: string;
  gelesen: boolean;
  erstelltAm: string;
  antragId: string | null;
}

export interface UserInput {
  benutzername: string;
  passwort: string;
  vorname: string;
  nachname: string;
  email: string;
  rolleId: string;
  abteilungId: AbteilungId | null;
}

export interface LoginCard {
  benutzername: string;
  passwort: string;
  vorname: string;
  nachname: string;
  rolle: string;
  abteilungId: AbteilungId | null;
}

export interface DbInfo {
  quelle: "eigene" | "vorschau";
  bezeichnung: string;
  notiz: string;
  tabellen: { name: string; zeilen: number }[];
}

export interface PortalSnap {
  session: Persisted;
  directory: LoginCard[];
  db: DbInfo | null;
}

export interface Persisted {
  users: Benutzer[];
  roles: Rolle[];
  antraege: Antrag[];
  logs: LogEintrag[];
  nachrichten: Nachricht[];
  seq: number;
  sessionUserId: string | null;
}

export const ABTEILUNGEN: Abteilung[] = [
  {
    id: "emt",
    kuerzel: "EMT",
    name: "Elektrotechnik und Metalltechnik",
    hinweis: "Anzahl der Unterrichtsstunden angeben.",
  },
  {
    id: "ipt",
    kuerzel: "IPT",
    name: "Informatik und Prozesstechnik",
    hinweis: "Raum oder Ort angeben.",
  },
  {
    id: "bbwq",
    kuerzel: "BBWQ",
    name: "Betriebswirtschaft",
    hinweis: "Partnerbetrieb oder Einrichtung angeben.",
  },
];

export const ANLAESSE = [
  "Unterrichtsvertretung",
  "Exkursion",
  "Raumwechsel",
  "Stundenplanänderung",
  "Mehrarbeit",
  "Projektwoche",
  "Fortbildung",
  "Sonstiges",
] as const;

export const PIPELINE = [
  "Entwurf",
  "Abteilungsleitung",
  "Stellvertretung",
  "Schulleitung",
  "Sekretariat",
  "Abschluss",
] as const;

export function abteilungOf(id: AbteilungId): Abteilung {
  return ABTEILUNGEN.find((item) => item.id === id) ?? ABTEILUNGEN[0];
}

export function fullName(user: Pick<Benutzer, "vorname" | "nachname">): string {
  return `${user.vorname} ${user.nachname}`;
}

export function statusLabel(status: AntragStatus): string {
  switch (status) {
    case "entwurf":
      return "Entwurf";
    case "beim_al":
      return "Beim Abteilungsleiter";
    case "beim_ssl":
      return "Beim stellv. Schulleiter";
    case "beim_sl":
      return "Beim Schulleiter";
    case "genehmigt":
      return "Genehmigt · Sekretariat";
    case "abgelehnt":
      return "Abgelehnt · Sekretariat";
    case "abgeschlossen":
      return "Abgeschlossen";
    case "zurueckgezogen":
      return "Zurückgezogen";
    case "archiviert":
      return "Archiviert";
    case "rueck_ssl":
      return "Rückabwicklung · SSL";
    case "rueck_al":
      return "Rückabwicklung · AL";
  }
}

export function statusHint(status: AntragStatus): string {
  switch (status) {
    case "entwurf":
      return "Noch nicht abgeschickt. Nur Sie sehen diesen Entwurf.";
    case "beim_al":
      return "Antrag abgeschickt. Die Abteilungsleitung prüft und zeichnet zweifach ab.";
    case "beim_ssl":
      return "Abgezeichnet von der Abteilungsleitung. Als Nächstes die stellvertretende Schulleitung.";
    case "beim_sl":
      return "Abgezeichnet von der stellvertretenden Schulleitung. Die Schulleitung entscheidet.";
    case "genehmigt":
      return "Genehmigt. Das Sekretariat zeichnet den Antrag abschließend ab.";
    case "abgelehnt":
      return "Abgelehnt. Die Abteilungsleitung bestätigt die Kenntnisnahme, das Sekretariat zeichnet ab.";
    case "abgeschlossen":
      return "Das Sekretariat hat abgezeichnet. Der Antrag ist abgeschlossen.";
    case "zurueckgezogen":
      return "Zurückgezogen, bevor die Abteilungsleitung abgezeichnet hat.";
    case "archiviert":
      return "Archiviert. Die Historie bleibt vollständig erhalten.";
    case "rueck_ssl":
      return "Die Schulleitung hat die Genehmigung zurückgezogen. Die Stellvertretung zieht ihre Abzeichnung zurück.";
    case "rueck_al":
      return "Rückabwicklung: die Abteilungsleitung zieht ihre Abzeichnung zurück.";
  }
}

export type StatusTone = "wait" | "ok" | "stop" | "draft" | "mute";

export function statusTone(status: AntragStatus): StatusTone {
  switch (status) {
    case "entwurf":
      return "draft";
    case "genehmigt":
    case "abgeschlossen":
      return "ok";
    case "abgelehnt":
    case "zurueckgezogen":
      return "stop";
    case "archiviert":
      return "mute";
    default:
      return "wait";
  }
}

export function pipelineIndex(status: AntragStatus): number {
  switch (status) {
    case "entwurf":
      return 0;
    case "beim_al":
    case "rueck_al":
      return 1;
    case "beim_ssl":
    case "rueck_ssl":
      return 2;
    case "beim_sl":
      return 3;
    case "genehmigt":
    case "abgelehnt":
      return 4;
    default:
      return 5;
  }
}

export function pipelineMode(status: AntragStatus): "run" | "done" | "stopped" {
  if (status === "abgeschlossen" || status === "archiviert") return "done";
  if (status === "zurueckgezogen" || status === "rueck_ssl" || status === "rueck_al") return "stopped";
  return "run";
}

export function homeFor(role: Rolle): AppPath {
  if (role.systemRole === "admin") return "/admin/benutzer";
  if (
    role.permissions.pages.applications &&
    ["department", "all", "completed"].includes(role.permissions.viewScope)
  ) {
    return "/antraege";
  }
  if (role.permissions.pages.inbox) return "/posteingang";
  if (role.permissions.pages.applications) return "/antraege";
  if (role.permissions.pages.own) return "/eigene";
  if (role.permissions.pages.drafts) return "/entwuerfe";
  return "/log";
}

export function pathAllowed(pathname: string, role: Rolle): boolean {
  const starts = (path: string) => pathname === path || pathname.startsWith(`${path}/`);
  if (role.systemRole === "admin") {
    return starts("/admin/benutzer") || starts("/admin/rollen") || starts("/admin/datenbank");
  }
  if (starts("/admin")) return false;
  if (starts("/posteingang")) return role.permissions.pages.inbox;
  if (pathname === "/antraege" || pathname === "/antraege/") {
    return role.permissions.pages.applications;
  }
  if (pathname.startsWith("/antraege/")) {
    const pages = role.permissions.pages;
    return pages.applications || pages.inbox || pages.own || pages.drafts || pages.logs;
  }
  if (starts("/entwuerfe")) return role.permissions.pages.drafts;
  if (starts("/eigene")) return role.permissions.pages.own;
  if (starts("/log")) return role.permissions.pages.logs;
  if (starts("/nachrichten")) return role.permissions.pages.inbox;
  return false;
}

export interface Capabilities {
  editDraft: boolean;
  withdraw: boolean;
  saveK: boolean;
  signAl: boolean;
  reroute: boolean;
  signSsl: boolean;
  approve: boolean;
  reject: boolean;
  rollbackSl: boolean;
  rollbackSsl: boolean;
  rollbackAl: boolean;
  signSek: boolean;
  kenntnis: boolean;
}

export type RoleViewScope = "none" | "own" | "department" | "all" | "completed";

export interface RolePages {
  inbox: boolean;
  applications: boolean;
  drafts: boolean;
  own: boolean;
  logs: boolean;
}

export interface RolePermissions {
  createAntrag: boolean;
  viewScope: RoleViewScope;
  pages: RolePages;
  actions: Capabilities;
}

const none: Capabilities = {
  editDraft: false,
  withdraw: false,
  saveK: false,
  signAl: false,
  reroute: false,
  signSsl: false,
  approve: false,
  reject: false,
  rollbackSl: false,
  rollbackSsl: false,
  rollbackAl: false,
  signSek: false,
  kenntnis: false,
};

export function defaultRolePermissions(systemRole: SystemRole | null): RolePermissions {
  const actions: Capabilities = {
    ...none,
    editDraft: true,
    withdraw: true,
    ...(systemRole === "al"
      ? { saveK: true, signAl: true, reroute: true, rollbackAl: true, kenntnis: true }
      : {}),
    ...(systemRole === "ssl" ? { signSsl: true, rollbackSsl: true } : {}),
    ...(systemRole === "sl" ? { approve: true, reject: true, rollbackSl: true } : {}),
    ...(systemRole === "sekretariat" ? { signSek: true } : {}),
  };
  const isNonAdmin = systemRole !== "admin";
  return {
    createAntrag: systemRole === "lehrer" || systemRole === "al" || systemRole === "ssl" || systemRole === "sl",
    viewScope:
      systemRole === "admin" || systemRole === "ssl" || systemRole === "sl"
        ? "all"
        : systemRole === "al"
          ? "department"
          : systemRole === "sekretariat"
            ? "completed"
            : "own",
    pages: {
      inbox: isNonAdmin,
      applications: isNonAdmin,
      drafts: systemRole === "lehrer" || systemRole === "al" || systemRole === "ssl" || systemRole === "sl",
      own: systemRole === "al" || systemRole === "ssl" || systemRole === "sl",
      logs: systemRole === "ssl" || systemRole === "sl",
    },
    actions,
  };
}

export function parseRolePermissions(value: unknown): RolePermissions | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  const pages = input.pages;
  const actions = input.actions;
  const viewScopes: RoleViewScope[] = ["none", "own", "department", "all", "completed"];
  const pageKeys = ["inbox", "applications", "drafts", "own", "logs"] as const;
  const actionKeys = [
    "editDraft", "withdraw", "saveK", "signAl", "reroute", "signSsl", "approve",
    "reject", "rollbackSl", "rollbackSsl", "rollbackAl", "signSek", "kenntnis",
  ] as const;
  function isBooleanRecord<const Keys extends readonly string[]>(
    candidate: unknown,
    keys: Keys,
  ): candidate is Record<Keys[number], boolean> {
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) return false;
    const record = candidate as Record<string, unknown>;
    return keys.every((key) => typeof record[key] === "boolean");
  }
  if (
    typeof input.createAntrag !== "boolean" ||
    typeof input.viewScope !== "string" ||
    !viewScopes.includes(input.viewScope as RoleViewScope) ||
    !isBooleanRecord(pages, pageKeys) ||
    !isBooleanRecord(actions, actionKeys)
  ) {
    return null;
  }
  return {
    createAntrag: input.createAntrag,
    viewScope: input.viewScope as RoleViewScope,
    pages: {
      inbox: pages.inbox,
      applications: pages.applications,
      drafts: pages.drafts,
      own: pages.own,
      logs: pages.logs,
    },
    actions: {
      editDraft: actions.editDraft,
      withdraw: actions.withdraw,
      saveK: actions.saveK,
      signAl: actions.signAl,
      reroute: actions.reroute,
      signSsl: actions.signSsl,
      approve: actions.approve,
      reject: actions.reject,
      rollbackSl: actions.rollbackSl,
      rollbackSsl: actions.rollbackSsl,
      rollbackAl: actions.rollbackAl,
      signSek: actions.signSek,
      kenntnis: actions.kenntnis,
    },
  };
}

const COMPLETED_SCOPE_STATUSES: AntragStatus[] = [
  "genehmigt",
  "abgelehnt",
  "abgeschlossen",
  "archiviert",
  "zurueckgezogen",
  "rueck_ssl",
  "rueck_al",
];

export function capabilities(user: Benutzer, role: Rolle, antrag: Antrag): Capabilities {
  const owner = antrag.erstellerId === user.id;
  const inViewScope = canView(user, role, antrag);
  const inWorkflowScope =
    role.permissions.viewScope === "department"
      ? user.abteilungId === antrag.abteilungId
      : role.permissions.viewScope === "completed"
        ? COMPLETED_SCOPE_STATUSES.includes(antrag.status)
        : inViewScope;
  const enabled = role.permissions.actions;
  return {
    ...none,
    editDraft: inViewScope && enabled.editDraft && owner && antrag.status === "entwurf",
    withdraw: inViewScope && enabled.withdraw && owner && antrag.status === "beim_al",
    saveK: inWorkflowScope && enabled.saveK && antrag.status === "beim_al",
    signAl: inWorkflowScope && enabled.signAl && antrag.status === "beim_al",
    reroute: inWorkflowScope && enabled.reroute && antrag.status === "beim_al",
    signSsl: inWorkflowScope && enabled.signSsl && antrag.status === "beim_ssl",
    approve: inWorkflowScope && enabled.approve && antrag.status === "beim_sl",
    reject: inWorkflowScope && enabled.reject && antrag.status === "beim_sl",
    rollbackSl: inWorkflowScope && enabled.rollbackSl && antrag.status === "genehmigt",
    rollbackSsl: inWorkflowScope && enabled.rollbackSsl && antrag.status === "rueck_ssl",
    rollbackAl: inWorkflowScope && enabled.rollbackAl && antrag.status === "rueck_al",
    signSek:
      inWorkflowScope &&
      enabled.signSek &&
      (antrag.status === "genehmigt" || antrag.status === "abgelehnt"),
    kenntnis: inWorkflowScope && enabled.kenntnis && antrag.status === "abgelehnt" && !antrag.alKenntnis,
  };
}

export function needsAction(user: Benutzer, role: Rolle, antrag: Antrag): boolean {
  const caps = capabilities(user, role, antrag);
  return (
    caps.saveK ||
    caps.signAl ||
    caps.reroute ||
    caps.signSsl ||
    caps.approve ||
    caps.reject ||
    caps.rollbackSl ||
    caps.rollbackSsl ||
    caps.rollbackAl ||
    caps.signSek ||
    caps.kenntnis
  );
}

export function canView(user: Benutzer, role: Rolle, antrag: Antrag): boolean {
  const scope = role.permissions.viewScope;
  if (scope === "none") return false;
  if (antrag.erstellerId === user.id) return true;
  if (antrag.status === "entwurf") return false;
  if (scope === "all") return true;
  if (scope === "department") return user.abteilungId === antrag.abteilungId;
  if (scope === "completed") return COMPLETED_SCOPE_STATUSES.includes(antrag.status);
  return false;
}

export function antraegeFor(
  user: Benutzer,
  role: Rolle,
  antraege: Antrag[],
  scope: "open" | "all" | "own",
): Antrag[] {
  return antraege
    .filter((antrag) => {
      if (antrag.status === "entwurf" || !canView(user, role, antrag)) return false;
      if (scope === "own" || role.permissions.viewScope === "own") return antrag.erstellerId === user.id;
      return scope === "all" || needsAction(user, role, antrag);
    })
    .sort((a, b) => b.aktualisiertAm.localeCompare(a.aktualisiertAm));
}

export function matchesQuery(antrag: Antrag, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const dept = abteilungOf(antrag.abteilungId);
  return [
    antrag.nummer,
    antrag.titel,
    antrag.anlass,
    antrag.beschreibung,
    antrag.klasse,
    antrag.erstellerName,
    antrag.partner,
    antrag.raum,
    statusLabel(antrag.status),
    dept.kuerzel,
    dept.name,
  ]
    .join(" ")
    .toLowerCase()
    .includes(q);
}

export function validateForm(antrag: Pick<Antrag, "anlass" | "titel" | "beschreibung" | "klasse" | "datum" | "raum" | "stunden" | "partner" | "abteilungId">): string | null {
  if (!antrag.anlass) return "Bitte einen Anlass wählen.";
  if (!antrag.titel.trim()) return "Bitte einen Titel angeben.";
  if (antrag.beschreibung.trim().length < 8) return "Bitte die Beschreibung etwas ausführlicher fassen.";
  if (!antrag.klasse.trim()) return "Bitte die Klasse angeben.";
  if (!antrag.datum) return "Bitte ein Datum angeben.";
  if (antrag.abteilungId === "emt" && !antrag.stunden.trim()) return "Bitte die Anzahl der Stunden angeben.";
  if (antrag.abteilungId === "ipt" && !antrag.raum.trim()) return "Bitte den Raum angeben.";
  if (antrag.abteilungId === "bbwq" && !antrag.partner.trim()) return "Bitte den Partnerbetrieb angeben.";
  return null;
}

export function canCreateAntrag(role: Rolle): boolean {
  return role.permissions.createAntrag && role.permissions.pages.drafts;
}

function antrag(partial: Omit<Antrag, keyof AntragForm | "kFeld" | "alKenntnis" | "erstelltAm" | "aktualisiertAm"> & Partial<Antrag>): Antrag {
  return {
    anlass: "Exkursion",
    titel: "",
    beschreibung: "",
    klasse: "",
    datum: "2026-12-12",
    raum: "",
    stunden: "",
    partner: "",
    kFeld: false,
    alKenntnis: true,
    erstelltAm: "2026-11-20T08:00:00.000Z",
    aktualisiertAm: "2026-11-20T08:00:00.000Z",
    ...partial,
  };
}

const INITIAL: Persisted = {
  seq: 1009,
  sessionUserId: null,
  roles: [
    {
      id: "r-admin",
      bezeichnung: "Administrator",
      beschreibung: "Verwaltet Benutzer und Rollen. Bearbeitet keine Anträge.",
      systemRole: "admin",
      permissions: defaultRolePermissions("admin"),
    },
    {
      id: "r-lehrer",
      bezeichnung: "Lehrer",
      beschreibung: "Stellt Anträge, speichert Entwürfe und kann vor der Abzeichnung zurückziehen.",
      systemRole: "lehrer",
      permissions: defaultRolePermissions("lehrer"),
    },
    {
      id: "r-al",
      bezeichnung: "Abteilungsleiter",
      beschreibung: "Zeichnet Anträge der eigenen Abteilung zweifach ab, setzt Feld K oder leitet um.",
      systemRole: "al",
      permissions: defaultRolePermissions("al"),
    },
    {
      id: "r-ssl",
      bezeichnung: "Stellvertretende Schulleitung",
      beschreibung: "Zeichnet nach der Abteilungsleitung zweifach ab und kann eine Genehmigung zurücknehmen.",
      systemRole: "ssl",
      permissions: defaultRolePermissions("ssl"),
    },
    {
      id: "r-sl",
      bezeichnung: "Schulleitung",
      beschreibung: "Genehmigt oder lehnt ab. Kann eine noch nicht abgeschlossene Genehmigung zurücknehmen.",
      systemRole: "sl",
      permissions: defaultRolePermissions("sl"),
    },
    {
      id: "r-sek",
      bezeichnung: "Sekretariat",
      beschreibung: "Zeichnet jeden Antrag am Ende doppelt ab, auch nach einer Ablehnung.",
      systemRole: "sekretariat",
      permissions: defaultRolePermissions("sekretariat"),
    },
  ],
  users: [
    {
      id: "u-admin",
      benutzername: "admin",
      passwort: "admin",
      vorname: "Petra",
      nachname: "Holm",
      email: "petra.holm@schule.example",
      rolleId: "r-admin",
      abteilungId: null,
    },
    {
      id: "u-jonas",
      benutzername: "lehrer",
      passwort: "lehrer",
      vorname: "Jonas",
      nachname: "Rehberg",
      email: "jonas.rehberg@schule.example",
      rolleId: "r-lehrer",
      abteilungId: "emt",
    },
    {
      id: "u-mira",
      benutzername: "lehrer.ipt",
      passwort: "lehrer",
      vorname: "Mira",
      nachname: "Solak",
      email: "mira.solak@schule.example",
      rolleId: "r-lehrer",
      abteilungId: "ipt",
    },
    {
      id: "u-lena",
      benutzername: "al.emt",
      passwort: "leiter",
      vorname: "Lena",
      nachname: "Krüger",
      email: "lena.krueger@schule.example",
      rolleId: "r-al",
      abteilungId: "emt",
    },
    {
      id: "u-karim",
      benutzername: "al.ipt",
      passwort: "leiter",
      vorname: "Karim",
      nachname: "Haddad",
      email: "karim.haddad@schule.example",
      rolleId: "r-al",
      abteilungId: "ipt",
    },
    {
      id: "u-svenja",
      benutzername: "al.bbwq",
      passwort: "leiter",
      vorname: "Svenja",
      nachname: "Orth",
      email: "svenja.orth@schule.example",
      rolleId: "r-al",
      abteilungId: "bbwq",
    },
    {
      id: "u-martin",
      benutzername: "ssl",
      passwort: "leiter",
      vorname: "Martin",
      nachname: "Vogel",
      email: "martin.vogel@schule.example",
      rolleId: "r-ssl",
      abteilungId: null,
    },
    {
      id: "u-helene",
      benutzername: "sl",
      passwort: "chef",
      vorname: "Helene",
      nachname: "Brandt",
      email: "helene.brandt@schule.example",
      rolleId: "r-sl",
      abteilungId: null,
    },
    {
      id: "u-anja",
      benutzername: "sekre",
      passwort: "sekre",
      vorname: "Anja",
      nachname: "Wolf",
      email: "anja.wolf@schule.example",
      rolleId: "r-sek",
      abteilungId: null,
    },
  ],
  antraege: [
    antrag({
      id: "a1001",
      nummer: "A-1001",
      erstellerId: "u-jonas",
      erstellerName: "Jonas Rehberg",
      abteilungId: "emt",
      status: "entwurf",
      anlass: "Unterrichtsvertretung",
      titel: "Vertretungsplan KW 49",
      beschreibung: "Vertretung für die ausgefallene Stunde in ME-11.",
      klasse: "ME-11",
      stunden: "2",
      datum: "2026-12-02",
      erstelltAm: "2026-11-28T07:40:00.000Z",
      aktualisiertAm: "2026-11-28T07:40:00.000Z",
    }),
    antrag({
      id: "a1002",
      nummer: "A-1002",
      erstellerId: "u-jonas",
      erstellerName: "Jonas Rehberg",
      abteilungId: "emt",
      status: "beim_al",
      anlass: "Exkursion",
      titel: "Wandertag Klasse ET-10",
      beschreibung:
        "Die Klasse ET-10 besucht am 12. Dezember den Betrieb Nordwerk. Der Unterricht entfällt an diesem Tag, eine Vertretung ist nicht nötig. Bitte um Freigabe.",
      klasse: "ET-10",
      stunden: "6",
      datum: "2026-12-12",
      erstelltAm: "2026-11-24T08:15:00.000Z",
      aktualisiertAm: "2026-11-24T08:15:00.000Z",
    }),
    antrag({
      id: "a1003",
      nummer: "A-1003",
      erstellerId: "u-mira",
      erstellerName: "Mira Solak",
      abteilungId: "ipt",
      status: "beim_ssl",
      anlass: "Raumwechsel",
      titel: "Raumtausch Labor 2",
      beschreibung:
        "Für den Netzwerkaufbau am 8. Dezember wird Labor 2 statt des Klassenraums benötigt. Die Parallelklasse weicht in Raum 1.14 aus.",
      klasse: "IT-12",
      raum: "Labor 2",
      datum: "2026-12-08",
      erstelltAm: "2026-11-22T09:00:00.000Z",
      aktualisiertAm: "2026-11-25T10:05:00.000Z",
    }),
    antrag({
      id: "a1004",
      nummer: "A-1004",
      erstellerId: "u-jonas",
      erstellerName: "Jonas Rehberg",
      abteilungId: "emt",
      status: "beim_sl",
      anlass: "Projektwoche",
      titel: "Projektwoche Robotik",
      beschreibung:
        "ET-11 arbeitet eine Woche an einer Roboterstation. Der Fachraum bleibt durchgängig belegt, Sport entfällt am Mittwoch.",
      klasse: "ET-11",
      stunden: "8",
      datum: "2026-12-15",
      erstelltAm: "2026-11-18T11:00:00.000Z",
      aktualisiertAm: "2026-11-26T14:20:00.000Z",
    }),
    antrag({
      id: "a1005",
      nummer: "A-1005",
      erstellerId: "u-mira",
      erstellerName: "Mira Solak",
      abteilungId: "ipt",
      status: "genehmigt",
      kFeld: true,
      anlass: "Exkursion",
      titel: "Messebesuch all about automation",
      beschreibung:
        "IT-11 fährt zur Messe. Bitte den Tag im Stundenplan kennzeichnen. Begleitung: Mira Solak.",
      klasse: "IT-11",
      raum: "außer Haus",
      datum: "2026-12-18",
      erstelltAm: "2026-11-12T08:00:00.000Z",
      aktualisiertAm: "2026-11-27T09:30:00.000Z",
    }),
    antrag({
      id: "a1006",
      nummer: "A-1006",
      erstellerId: "u-jonas",
      erstellerName: "Jonas Rehberg",
      abteilungId: "emt",
      status: "abgelehnt",
      alKenntnis: false,
      anlass: "Mehrarbeit",
      titel: "Zusatzstunde Freitag, 7. Stunde",
      beschreibung:
        "ME-10 benötigt eine zusätzliche Übungsstunde vor der Klassenarbeit. Vorgeschlagen ist Freitag, 7. Stunde.",
      klasse: "ME-10",
      stunden: "1",
      datum: "2026-12-05",
      erstelltAm: "2026-11-19T13:00:00.000Z",
      aktualisiertAm: "2026-11-28T16:10:00.000Z",
    }),
    antrag({
      id: "a1007",
      nummer: "A-1007",
      erstellerId: "u-jonas",
      erstellerName: "Jonas Rehberg",
      abteilungId: "bbwq",
      status: "abgeschlossen",
      anlass: "Exkursion",
      titel: "Betriebspraktikum ET-11",
      beschreibung: "Drei Tage Praktikum bei der Stahlbau Holm GmbH. Aufsicht durch den Betrieb, Besuch am zweiten Tag.",
      klasse: "ET-11",
      partner: "Stahlbau Holm GmbH",
      datum: "2026-11-16",
      erstelltAm: "2026-11-02T08:00:00.000Z",
      aktualisiertAm: "2026-11-18T15:00:00.000Z",
    }),
    antrag({
      id: "a1008",
      nummer: "A-1008",
      erstellerId: "u-lena",
      erstellerName: "Lena Krüger",
      abteilungId: "emt",
      status: "entwurf",
      anlass: "Fortbildung",
      titel: "Fortbildung speicherprogrammierbare Steuerungen",
      beschreibung: "Eintägige Fortbildung, Vertretung für ET-12 ist mit Herrn Rehberg abgesprochen.",
      klasse: "ET-12",
      stunden: "4",
      datum: "2027-01-14",
      erstelltAm: "2026-11-29T17:00:00.000Z",
      aktualisiertAm: "2026-11-29T17:00:00.000Z",
    }),
  ],
  logs: [
    {
      id: "l1",
      zeitpunkt: "2026-11-28T16:10:00.000Z",
      aktion: "Antrag abgelehnt",
      benutzerId: "u-helene",
      benutzerName: "Helene Brandt",
      details: "Zusatzstunde lässt sich nicht in den Freitagsplan legen. Abteilungsleitung wurde zur Kenntnisnahme gebeten.",
      antragId: "a1006",
      antragNummer: "A-1006",
    },
    {
      id: "l2",
      zeitpunkt: "2026-11-27T09:30:00.000Z",
      aktion: "Antrag genehmigt",
      benutzerId: "u-helene",
      benutzerName: "Helene Brandt",
      details: "Messebesuch genehmigt. Feld K ist gesetzt, das Sekretariat wurde gesondert informiert.",
      antragId: "a1005",
      antragNummer: "A-1005",
    },
    {
      id: "l3",
      zeitpunkt: "2026-11-26T14:20:00.000Z",
      aktion: "Vom stellv. Schulleiter abgezeichnet",
      benutzerId: "u-martin",
      benutzerName: "Martin Vogel",
      details: "2-fache Bestätigung für die Projektwoche Robotik.",
      antragId: "a1004",
      antragNummer: "A-1004",
    },
    {
      id: "l4",
      zeitpunkt: "2026-11-25T10:05:00.000Z",
      aktion: "Vom Abteilungsleiter abgezeichnet",
      benutzerId: "u-karim",
      benutzerName: "Karim Haddad",
      details: "2-fache Bestätigung. Feld K: nicht gesetzt. Raumtausch Labor 2 ist mit der Parallelklasse abgestimmt.",
      antragId: "a1003",
      antragNummer: "A-1003",
    },
    {
      id: "l5",
      zeitpunkt: "2026-11-24T08:15:00.000Z",
      aktion: "Antrag eingereicht",
      benutzerId: "u-jonas",
      benutzerName: "Jonas Rehberg",
      details: "Wandertag Klasse ET-10 an die Abteilung EMT geschickt.",
      antragId: "a1002",
      antragNummer: "A-1002",
    },
    {
      id: "l6",
      zeitpunkt: "2026-11-21T11:40:00.000Z",
      aktion: "Vom Abteilungsleiter abgezeichnet",
      benutzerId: "u-lena",
      benutzerName: "Lena Krüger",
      details: "2-fache Bestätigung der Projektwoche. Feld K: nicht gesetzt.",
      antragId: "a1004",
      antragNummer: "A-1004",
    },
    {
      id: "l7",
      zeitpunkt: "2026-11-18T15:00:00.000Z",
      aktion: "Vom Sekretariat abgezeichnet",
      benutzerId: "u-anja",
      benutzerName: "Anja Wolf",
      details: "Doppelte Abzeichnung. Antrag abgeschlossen und archiviert.",
      antragId: "a1007",
      antragNummer: "A-1007",
    },
    {
      id: "l8",
      zeitpunkt: "2026-11-17T09:12:00.000Z",
      aktion: "Antrag genehmigt",
      benutzerId: "u-helene",
      benutzerName: "Helene Brandt",
      details: "Betriebspraktikum genehmigt.",
      antragId: "a1007",
      antragNummer: "A-1007",
    },
    {
      id: "l9",
      zeitpunkt: "2026-11-26T09:00:00.000Z",
      aktion: "Vom stellv. Schulleiter abgezeichnet",
      benutzerId: "u-martin",
      benutzerName: "Martin Vogel",
      details: "2-fache Bestätigung des Messebesuchs.",
      antragId: "a1005",
      antragNummer: "A-1005",
    },
    {
      id: "l10",
      zeitpunkt: "2026-11-20T08:30:00.000Z",
      aktion: "Vom Abteilungsleiter abgezeichnet",
      benutzerId: "u-karim",
      benutzerName: "Karim Haddad",
      details: "2-fache Bestätigung. Feld K: gesetzt. Sekretariat wurde auf Untis hingewiesen.",
      antragId: "a1005",
      antragNummer: "A-1005",
    },
  ],
  nachrichten: [
    {
      id: "m1",
      empfaengerId: "u-lena",
      titel: "Neuer Antrag A-1002",
      text: "Jonas Rehberg hat „Wandertag Klasse ET-10“ für EMT eingereicht. Bitte prüfen und zweifach abzeichnen oder umleiten.",
      gelesen: false,
      erstelltAm: "2026-11-24T08:15:00.000Z",
      antragId: "a1002",
    },
    {
      id: "m2",
      empfaengerId: "u-lena",
      titel: "Ablehnung A-1006 – Kenntnisnahme",
      text: "Die Schulleitung hat „Zusatzstunde Freitag, 7. Stunde“ abgelehnt. Bitte die Kenntnisnahme am Antrag bestätigen.",
      gelesen: false,
      erstelltAm: "2026-11-28T16:10:00.000Z",
      antragId: "a1006",
    },
    {
      id: "m3",
      empfaengerId: "u-martin",
      titel: "Antrag A-1003 zur Abzeichnung",
      text: "„Raumtausch Labor 2“ wurde von Karim Haddad abgezeichnet und wartet auf Ihre zweifache Bestätigung.",
      gelesen: false,
      erstelltAm: "2026-11-25T10:05:00.000Z",
      antragId: "a1003",
    },
    {
      id: "m4",
      empfaengerId: "u-helene",
      titel: "Antrag A-1004 zur Entscheidung",
      text: "„Projektwoche Robotik“ liegt nach der Abzeichnung durch die Stellvertretung bei Ihnen.",
      gelesen: false,
      erstelltAm: "2026-11-26T14:20:00.000Z",
      antragId: "a1004",
    },
    {
      id: "m5",
      empfaengerId: "u-anja",
      titel: "Feld K bei A-1005",
      text: "Beim genehmigten Antrag „Messebesuch all about automation“ ist Feld K gesetzt. Bitte den Tag neben Untis berücksichtigen und den Antrag abzeichnen.",
      gelesen: false,
      erstelltAm: "2026-11-27T09:30:00.000Z",
      antragId: "a1005",
    },
    {
      id: "m6",
      empfaengerId: "u-anja",
      titel: "Abgelehnter Antrag A-1006",
      text: "„Zusatzstunde Freitag, 7. Stunde“ wurde abgelehnt und wartet auf die Abzeichnung des Sekretariats.",
      gelesen: false,
      erstelltAm: "2026-11-28T16:10:00.000Z",
      antragId: "a1006",
    },
    {
      id: "m7",
      empfaengerId: "u-jonas",
      titel: "Antrag A-1004 liegt bei der Schulleitung",
      text: "Ihre Projektwoche Robotik wurde von der stellvertretenden Schulleitung abgezeichnet.",
      gelesen: false,
      erstelltAm: "2026-11-26T14:20:00.000Z",
      antragId: "a1004",
    },
    {
      id: "m8",
      empfaengerId: "u-jonas",
      titel: "Antrag A-1006 abgelehnt",
      text: "Die Schulleitung hat die Zusatzstunde abgelehnt. Das Sekretariat zeichnet den Vorgang noch ab.",
      gelesen: true,
      erstelltAm: "2026-11-28T16:10:00.000Z",
      antragId: "a1006",
    },
    {
      id: "m9",
      empfaengerId: "u-mira",
      titel: "Antrag A-1005 genehmigt",
      text: "Der Messebesuch ist genehmigt. Das Sekretariat schließt den Vorgang ab. Feld K wurde gesetzt.",
      gelesen: false,
      erstelltAm: "2026-11-27T09:30:00.000Z",
      antragId: "a1005",
    },
  ],
};

export function freshState(): Persisted {
  return structuredClone(INITIAL);
}
