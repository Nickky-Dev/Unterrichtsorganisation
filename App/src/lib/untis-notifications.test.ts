import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { defaultRolePermissions, freshState } from "./domain.ts";
import {
  buildUntisWorkflowPreview,
  buildUntisWorkflowNotifications,
  emptyUntisRecipientMappings,
  parseUntisRecipientIds,
  untisSettingsFromForm,
  type UntisNotificationSettings,
} from "./untis-notifications.ts";

describe("Untis workflow notification settings", () => {
  it("parses unique positive recipient IDs and rejects invalid values", () => {
    assert.deepEqual(parseUntisRecipientIds("17, 18 17", "Test"), [17, 18]);
    assert.throws(() => parseUntisRecipientIds("17,abc", "Test"), /positive Zahlen/);
    assert.throws(() => parseUntisRecipientIds("0", "Test"), /positive Zahl/);
  });

  it("requires every workflow role to be mapped before enabling notifications", () => {
    const form = {
      enabled: true,
      tenantId: "2226600",
      schoolYearId: "44",
      recipients: {
        secretariat: "101",
        al: { emt: "102", ipt: "", bbwq: "104" },
        ssl: "105",
        sl: "106",
      },
    };
    assert.throws(() => untisSettingsFromForm(form), /Abteilungsleitung IPT/);
  });

  it("maps new portal messages to the configured role and department IDs", () => {
    const before = freshState();
    before.roles = [
      {
        id: "al-role",
        bezeichnung: "Abteilungsleitung",
        beschreibung: "",
        systemRole: "al",
        permissions: defaultRolePermissions("al"),
      },
    ];
    before.users = [
      {
        id: "al-user",
        benutzername: "al",
        passwort: "",
        vorname: "Leitung",
        nachname: "EMT",
        email: "",
        rolleId: "al-role",
        abteilungId: "emt",
      },
    ];
    before.nachrichten = [];
    before.logs = [];
    const after = structuredClone(before);
    after.nachrichten = [
      {
        id: "note-1",
        empfaengerId: "al-user",
        titel: "Neuer Antrag",
        text: "Bitte prüfen.",
        gelesen: false,
        erstelltAm: "2026-01-01T10:00:00.000Z",
        antragId: "application-1",
      },
    ];
    after.logs = [
      {
        id: "log-1",
        zeitpunkt: "2026-01-01T10:00:00.000Z",
        aktion: "Antrag eingereicht",
        benutzerId: "teacher",
        benutzerName: "Lehrkraft",
        details: "",
        antragId: "application-1",
        antragNummer: "A-1",
      },
    ];
    const recipients = emptyUntisRecipientMappings();
    recipients.al.emt = [202];
    recipients.al.ipt = [203];
    const settings: UntisNotificationSettings = {
      enabled: true,
      tenantId: "2226600",
      schoolYearId: "44",
      recipients,
    };

    assert.deepEqual(buildUntisWorkflowNotifications(before, after, settings), [
      {
        eventKey: "log-1:0",
        antragId: "application-1",
        subject: "Neuer Antrag",
        content: "Bitte prüfen.",
        recipientUserIds: [202],
        recipientLabels: ["Abteilungsleitung (EMT)"],
      },
    ]);

    assert.deepEqual(
      buildUntisWorkflowPreview(before, after, {
        ...settings,
        enabled: false,
        recipients: emptyUntisRecipientMappings(),
      }),
      [
        {
          eventKey: "log-1:0",
          antragId: "application-1",
          subject: "Neuer Antrag",
          content: "Bitte prüfen.",
          recipientUserIds: [],
          recipientLabels: ["Abteilungsleitung (EMT)"],
        },
      ],
    );
  });

  it("does not create notifications while the feature is disabled", () => {
    const state = freshState();
    assert.deepEqual(
      buildUntisWorkflowNotifications(state, state, {
        enabled: false,
        tenantId: "2226600",
        schoolYearId: "44",
        recipients: emptyUntisRecipientMappings(),
      }),
      [],
    );
  });
});
