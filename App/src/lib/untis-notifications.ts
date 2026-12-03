import type { AbteilungId, Nachricht, Persisted, SystemRole } from "@/lib/domain";

export interface UntisRecipientMappings {
  secretariat: number[];
  al: Record<AbteilungId, number[]>;
  ssl: number[];
  sl: number[];
}

export interface UntisNotificationSettings {
  enabled: boolean;
  tenantId: string;
  schoolYearId: string;
  recipients: UntisRecipientMappings;
}

export interface UntisNotificationSettingsForm {
  enabled: boolean;
  tenantId: string;
  schoolYearId: string;
  recipients: {
    secretariat: string;
    al: Record<AbteilungId, string>;
    ssl: string;
    sl: string;
  };
}

export interface UntisWorkflowNotification {
  eventKey: string;
  antragId: string;
  subject: string;
  content: string;
  recipientUserIds: number[];
  recipientLabels: string[];
}

const NOTIFIED_ROLES = new Set<SystemRole>(["sekretariat", "al", "ssl", "sl"]);

export function emptyUntisRecipientMappings(): UntisRecipientMappings {
  return {
    secretariat: [],
    al: { emt: [], ipt: [], bbwq: [] },
    ssl: [],
    sl: [],
  };
}

export function emptyUntisNotificationSettingsForm(
  tenantId: string,
  schoolYearId: string,
): UntisNotificationSettingsForm {
  return {
    enabled: false,
    tenantId,
    schoolYearId,
    recipients: {
      secretariat: "",
      al: { emt: "", ipt: "", bbwq: "" },
      ssl: "",
      sl: "",
    },
  };
}

export function parseUntisRecipientIds(value: string, label: string): number[] {
  const entries = value.trim().split(/[,\s;]+/).filter(Boolean);
  if (entries.length > 100) throw new Error(`${label}: höchstens 100 Empfänger-IDs eintragen.`);

  const ids = entries.map((entry) => {
    if (!/^\d{1,10}$/.test(entry)) {
      throw new Error(`${label}: IDs als positive Zahlen, getrennt durch Komma, eingeben.`);
    }
    const id = Number(entry);
    if (!Number.isSafeInteger(id) || id < 1) {
      throw new Error(`${label}: jede Empfänger-ID muss eine positive Zahl sein.`);
    }
    return id;
  });
  return [...new Set(ids)];
}

export function untisSettingsFromForm(form: UntisNotificationSettingsForm): UntisNotificationSettings {
  const tenantId = form.tenantId.trim();
  const schoolYearId = form.schoolYearId.trim();
  if (!/^\d{1,20}$/.test(tenantId)) throw new Error("Die Tenant-ID muss eine positive Zahl sein.");
  if (!/^\d{1,20}$/.test(schoolYearId)) throw new Error("Die Schuljahr-ID muss eine positive Zahl sein.");

  const recipients: UntisRecipientMappings = {
    secretariat: parseUntisRecipientIds(form.recipients.secretariat, "Sekretariat"),
    al: {
      emt: parseUntisRecipientIds(form.recipients.al.emt, "Abteilungsleitung EMT"),
      ipt: parseUntisRecipientIds(form.recipients.al.ipt, "Abteilungsleitung IPT"),
      bbwq: parseUntisRecipientIds(form.recipients.al.bbwq, "Abteilungsleitung BBWQ"),
    },
    ssl: parseUntisRecipientIds(form.recipients.ssl, "Stellvertretende Schulleitung"),
    sl: parseUntisRecipientIds(form.recipients.sl, "Schulleitung"),
  };

  if (form.enabled) {
    const required: { name: string; ids: number[] }[] = [
      { name: "Sekretariat", ids: recipients.secretariat },
      { name: "Abteilungsleitung EMT", ids: recipients.al.emt },
      { name: "Abteilungsleitung IPT", ids: recipients.al.ipt },
      { name: "Abteilungsleitung BBWQ", ids: recipients.al.bbwq },
      { name: "Stellvertretende Schulleitung", ids: recipients.ssl },
      { name: "Schulleitung", ids: recipients.sl },
    ];
    const missing = required.filter((item) => item.ids.length === 0).map((item) => item.name);
    if (missing.length > 0) {
      throw new Error(`Vor dem Aktivieren Empfänger-IDs eintragen für: ${missing.join(", ")}.`);
    }
  }

  return { enabled: form.enabled, tenantId, schoolYearId, recipients };
}

export function untisSettingsToForm(settings: UntisNotificationSettings): UntisNotificationSettingsForm {
  const list = (ids: number[]) => ids.join(", ");
  return {
    enabled: settings.enabled,
    tenantId: settings.tenantId,
    schoolYearId: settings.schoolYearId,
    recipients: {
      secretariat: list(settings.recipients.secretariat),
      al: {
        emt: list(settings.recipients.al.emt),
        ipt: list(settings.recipients.al.ipt),
        bbwq: list(settings.recipients.al.bbwq),
      },
      ssl: list(settings.recipients.ssl),
      sl: list(settings.recipients.sl),
    },
  };
}

export function normalizeUntisRecipientMappings(value: unknown): UntisRecipientMappings {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return emptyUntisRecipientMappings();
  }
  const raw = value as Record<string, unknown>;
  const rawAl =
    typeof raw.al === "object" && raw.al !== null && !Array.isArray(raw.al)
      ? (raw.al as Record<string, unknown>)
      : {};
  const ids = (candidate: unknown): number[] => {
    if (!Array.isArray(candidate)) return [];
    return [
      ...new Set(
        candidate.filter(
          (id): id is number => typeof id === "number" && Number.isSafeInteger(id) && id > 0,
        ),
      ),
    ];
  };
  return {
    secretariat: ids(raw.secretariat),
    al: {
      emt: ids(rawAl.emt),
      ipt: ids(rawAl.ipt),
      bbwq: ids(rawAl.bbwq),
    },
    ssl: ids(raw.ssl),
    sl: ids(raw.sl),
  };
}

function recipientIdsForRole(
  role: SystemRole,
  departmentId: AbteilungId | null,
  recipients: UntisRecipientMappings,
): number[] {
  switch (role) {
    case "sekretariat":
      return recipients.secretariat;
    case "al":
      return departmentId ? recipients.al[departmentId] : [];
    case "ssl":
      return recipients.ssl;
    case "sl":
      return recipients.sl;
    default:
      return [];
  }
}

export function buildUntisWorkflowNotifications(
  before: Persisted,
  after: Persisted,
  settings: UntisNotificationSettings,
): UntisWorkflowNotification[] {
  if (!settings.enabled) return [];
  return buildWorkflowNotifications(before, after, settings, false);
}

export function buildUntisWorkflowPreview(
  before: Persisted,
  after: Persisted,
  settings: UntisNotificationSettings,
): UntisWorkflowNotification[] {
  return buildWorkflowNotifications(before, after, settings, true);
}

function buildWorkflowNotifications(
  before: Persisted,
  after: Persisted,
  settings: UntisNotificationSettings,
  allowUnmappedRecipients: boolean,
): UntisWorkflowNotification[] {
  const oldMessageIds = new Set(before.nachrichten.map((item) => item.id));
  const newMessages = after.nachrichten.filter((item) => !oldMessageIds.has(item.id));
  if (newMessages.length === 0) return [];

  const oldLogIds = new Set(before.logs.map((item) => item.id));
  const eventKey = after.logs.find((item) => !oldLogIds.has(item.id))?.id ?? newMessages[0].id;
  const grouped = new Map<
    string,
    { note: Nachricht; recipientIds: Set<number>; recipientLabels: Set<string> }
  >();

  for (const note of newMessages) {
    const recipient = after.users.find((item) => item.id === note.empfaengerId);
    const role = recipient ? after.roles.find((item) => item.id === recipient.rolleId) : undefined;
    if (!recipient || !role?.systemRole || !NOTIFIED_ROLES.has(role.systemRole)) continue;
    const recipientIds = recipientIdsForRole(role.systemRole, recipient.abteilungId, settings.recipients);
    if (recipientIds.length === 0 && !allowUnmappedRecipients) {
      throw new Error(`Für die Untis-Benachrichtigung fehlt eine Empfänger-ID für die Rolle ${role.bezeichnung}.`);
    }

    const key = `${note.titel}\u0000${note.text}`;
    const group = grouped.get(key) ?? {
      note,
      recipientIds: new Set<number>(),
      recipientLabels: new Set<string>(),
    };
    recipientIds.forEach((id) => group.recipientIds.add(id));
    const departmentLabel =
      role.systemRole === "al" && recipient.abteilungId
        ? ` (${recipient.abteilungId.toUpperCase()})`
        : "";
    group.recipientLabels.add(`${role.bezeichnung}${departmentLabel}`);
    grouped.set(key, group);
  }

  return [...grouped.values()].map(({ note, recipientIds, recipientLabels }, index) => {
    if (!note.antragId) throw new Error("Eine Workflow-Benachrichtigung hat keine Antrags-ID.");
    return {
      eventKey: `${eventKey}:${index}`,
      antragId: note.antragId,
      subject: note.titel.slice(0, 255),
      content: note.text.slice(0, 16_000),
      recipientUserIds: [...recipientIds],
      recipientLabels: [...recipientLabels],
    };
  });
}
