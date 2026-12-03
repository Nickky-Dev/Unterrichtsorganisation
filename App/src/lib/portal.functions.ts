import { createServerFn } from "@tanstack/react-start";
import type { AbteilungId, AntragForm, PortalSnap, RolePermissions, UserInput } from "@/lib/domain";
import type { UntisNotificationSettingsForm } from "@/lib/untis-notifications";

type Fail = { ok: false; error: string };
type OkSnap = { ok: true; snap: PortalSnap };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function str(value: unknown, max = 4000): string {
  return typeof value === "string" ? value.slice(0, max) : "";
}

function isAbteilung(value: unknown): value is AbteilungId {
  return value === "emt" || value === "ipt" || value === "bbwq";
}

function formOf(value: unknown): AntragForm {
  const raw = isRecord(value) ? value : {};
  return {
    anlass: str(raw.anlass, 80),
    titel: str(raw.titel, 160),
    beschreibung: str(raw.beschreibung, 4000),
    klasse: str(raw.klasse, 40),
    datum: str(raw.datum, 20),
    raum: str(raw.raum, 80),
    stunden: str(raw.stunden, 20),
    partner: str(raw.partner, 160),
  };
}

function untisSettingsFormOf(value: unknown): UntisNotificationSettingsForm {
  const raw = isRecord(value) ? value : {};
  const recipients = isRecord(raw.recipients) ? raw.recipients : {};
  const al = isRecord(recipients.al) ? recipients.al : {};
  return {
    enabled: raw.enabled === true,
    tenantId: str(raw.tenantId, 20),
    schoolYearId: str(raw.schoolYearId, 20),
    recipients: {
      secretariat: str(recipients.secretariat, 2000),
      al: {
        emt: str(al.emt, 2000),
        ipt: str(al.ipt, 2000),
        bbwq: str(al.bbwq, 2000),
      },
      ssl: str(recipients.ssl, 2000),
      sl: str(recipients.sl, 2000),
    },
  };
}

function userOf(value: unknown): UserInput {
  const raw = isRecord(value) ? value : {};
  const abteilung = raw.abteilungId;
  return {
    benutzername: str(raw.benutzername, 32),
    passwort: str(raw.passwort, 200),
    vorname: str(raw.vorname, 80),
    nachname: str(raw.nachname, 80),
    email: str(raw.email, 160),
    rolleId: str(raw.rolleId, 40),
    abteilungId: isAbteilung(abteilung) ? abteilung : null,
  };
}

export const loadPortal = createServerFn({ method: "POST" }).handler(async (): Promise<PortalSnap> => {
  const api = await import("./portal.server");
  return api.loadPortal();
});

export const loginPortal = createServerFn({ method: "POST" })
  .validator((data: { benutzername: string; passwort: string }) => data)
  .handler(async ({ data }) => {
    const api = await import("./portal.server");
    return api.login(str(data?.benutzername, 80), str(data?.passwort, 200));
  });

export const logoutPortal = createServerFn({ method: "POST" }).handler(async () => {
  const api = await import("./portal.server");
  return api.logout();
});

export const resetPortal = createServerFn({ method: "POST" }).handler(async () => {
  const api = await import("./portal.server");
  return api.resetDemo();
});

export const saveUserPortal = createServerFn({ method: "POST" })
  .validator((data: { input: UserInput; id?: string }) => data)
  .handler(async ({ data }): Promise<OkSnap | Fail> => {
    const api = await import("./portal.server");
    return api.saveUser(userOf(data?.input), data?.id ? str(data.id, 40) : undefined);
  });

export const deleteUserPortal = createServerFn({ method: "POST" })
  .validator((data: { id: string }) => data)
  .handler(async ({ data }) => {
    const api = await import("./portal.server");
    return api.deleteUser(str(data?.id, 40));
  });

export const saveRolePortal = createServerFn({ method: "POST" })
  .validator((data: { bezeichnung: string; beschreibung: string; permissions: RolePermissions; id?: string }) => data)
  .handler(async ({ data }) => {
    const api = await import("./portal.server");
    return api.saveRole(
      {
        bezeichnung: str(data?.bezeichnung, 80),
        beschreibung: str(data?.beschreibung, 500),
        permissions: data.permissions,
      },
      data?.id ? str(data.id, 40) : undefined,
    );
  });

export const deleteRolePortal = createServerFn({ method: "POST" })
  .validator((data: { id: string }) => data)
  .handler(async ({ data }) => {
    const api = await import("./portal.server");
    return api.deleteRole(str(data?.id, 40));
  });

export const createEntwurfPortal = createServerFn({ method: "POST" })
  .validator((data: { abteilungId: AbteilungId }) => data)
  .handler(async ({ data }) => {
    if (!isAbteilung(data?.abteilungId)) return { ok: false as const, error: "Bitte eine Abteilung wählen." };
    const api = await import("./portal.server");
    return api.createEntwurf(data.abteilungId);
  });

export const updateEntwurfPortal = createServerFn({ method: "POST" })
  .validator((data: { id: string; patch: AntragForm }) => data)
  .handler(async ({ data }) => {
    const api = await import("./portal.server");
    return api.updateEntwurf(str(data?.id, 40), formOf(data?.patch));
  });

export const deleteEntwurfPortal = createServerFn({ method: "POST" })
  .validator((data: { id: string }) => data)
  .handler(async ({ data }) => {
    const api = await import("./portal.server");
    return api.deleteEntwurf(str(data?.id, 40));
  });

export const submitEntwurfPortal = createServerFn({ method: "POST" })
  .validator((data: { id: string }) => data)
  .handler(async ({ data }) => {
    const api = await import("./portal.server");
    return api.submitEntwurf(str(data?.id, 40));
  });

export const antragAction = createServerFn({ method: "POST" })
  .validator(
    (data: {
      kind: string;
      id: string;
      bemerkung?: string;
      kFeld?: boolean;
      abteilungId?: AbteilungId;
    }) => data,
  )
  .handler(async ({ data }) => {
    const api = await import("./portal.server");
    const id = str(data?.id, 40);
    const bemerkung = str(data?.bemerkung, 1000);
    switch (data?.kind) {
      case "withdraw":
        return api.withdraw(id, bemerkung);
      case "k":
        return api.setKFeld(id, Boolean(data.kFeld));
      case "signAl":
        return api.signAl(id, bemerkung, Boolean(data.kFeld));
      case "reroute":
        if (!isAbteilung(data.abteilungId)) return { ok: false as const, error: "Bitte eine Abteilung wählen." };
        return api.reroute(id, data.abteilungId, bemerkung);
      case "signSsl":
        return api.signSsl(id, bemerkung);
      case "approve":
        return api.approve(id, bemerkung);
      case "reject":
        return api.reject(id, bemerkung);
      case "signSek":
        return api.signSek(id, bemerkung);
      case "rollback":
        return api.rollback(id, bemerkung);
      case "kenntnis":
        return api.kenntnis(id);
      case "read":
        return api.markGelesen(id);
      case "readAll":
        return api.markAllGelesen();
      default:
        return { ok: false as const, error: "Unbekannte Aktion." };
    }
  });

export const saveDatabasePortal = createServerFn({ method: "POST" })
  .validator((data: { bezeichnung: string; notiz: string }) => data)
  .handler(async ({ data }) => {
    const api = await import("./portal.server");
    return api.saveDatabase(str(data?.bezeichnung, 80), str(data?.notiz, 280));
  });

export const sendUntisManualTestPortal = createServerFn({ method: "POST" })
  .validator((data: { recipientUserId: string; subject: string; content: string }) => data)
  .handler(async ({ data }) => {
    const api = await import("./portal.server");
    return api.sendUntisManualTest({
      recipientUserId: Number(str(data?.recipientUserId, 10)),
      subject: str(data?.subject, 255),
      content: str(data?.content, 16_000),
    });
  });

export const getUntisNotificationAdminDataPortal = createServerFn({ method: "POST" }).handler(async () => {
  const api = await import("./portal.server");
  return api.getUntisNotificationAdminData();
});

export const saveUntisNotificationSettingsPortal = createServerFn({ method: "POST" })
  .validator((data: { settings: UntisNotificationSettingsForm }) => data)
  .handler(async ({ data }) => {
    const api = await import("./portal.server");
    return api.saveUntisNotificationSettings(untisSettingsFormOf(data?.settings));
  });

export const retryUntisNotificationPortal = createServerFn({ method: "POST" })
  .validator((data: { id: string; confirmNoDelivery: boolean }) => data)
  .handler(async ({ data }) => {
    const api = await import("./portal.server");
    return api.retryUntisNotification(str(data?.id, 80), data?.confirmNoDelivery === true);
  });
