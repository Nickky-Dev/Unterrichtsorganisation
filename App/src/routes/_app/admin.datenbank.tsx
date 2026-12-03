import { createFileRoute } from "@tanstack/react-router";
import { Database } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { usePortal } from "@/lib/store";
import {
  getUntisNotificationAdminDataPortal,
  retryUntisNotificationPortal,
  saveUntisNotificationSettingsPortal,
  sendUntisManualTestPortal,
} from "@/lib/portal.functions";
import {
  emptyUntisNotificationSettingsForm,
  type UntisNotificationSettingsForm,
} from "@/lib/untis-notifications";
import { Button, Field, PageHeader, Panel, SelectInput, TextArea, TextInput } from "@/components/ui";

type UntisDelivery = {
  id: string;
  createdAt: string;
  subject: string;
  status: "pending" | "sending" | "sent" | "failed" | "unknown";
  recipientCount: number;
  error: string | null;
};

type UntisPreview = {
  id: string;
  antragId: string;
  createdAt: string;
  subject: string;
  content: string;
  recipientLabels: string[];
  recipientUserIds: number[];
};

const deliveryStatusLabel: Record<UntisDelivery["status"], string> = {
  pending: "Ausstehend",
  sending: "Wird gesendet",
  sent: "Gesendet",
  failed: "Fehlgeschlagen",
  unknown: "Status unklar",
};

export const Route = createFileRoute("/_app/admin/datenbank")({
  component: DatenbankPage,
});

function DatenbankPage() {
  const db = usePortal((s) => s.db);
  const [bezeichnung, setBezeichnung] = useState(db?.bezeichnung ?? "");
  const [notiz, setNotiz] = useState(db?.notiz ?? "");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [recipientUserId, setRecipientUserId] = useState("");
  const [subject, setSubject] = useState("Testnachricht Unterrichtsorganisation");
  const [content, setContent] = useState("Manuell ausgelöste Testnachricht aus der Unterrichtsorganisation.");
  const [untisError, setUntisError] = useState("");
  const [untisWarning, setUntisWarning] = useState("");
  const [untisPending, setUntisPending] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [untisSettings, setUntisSettings] = useState<UntisNotificationSettingsForm>(
    emptyUntisNotificationSettingsForm("2226600", "44"),
  );
  const [untisDeliveries, setUntisDeliveries] = useState<UntisDelivery[]>([]);
  const [untisPreviews, setUntisPreviews] = useState<UntisPreview[]>([]);
  const [untisCredentialsConfigured, setUntisCredentialsConfigured] = useState(false);
  const [untisSettingsError, setUntisSettingsError] = useState("");
  const [untisSettingsLoading, setUntisSettingsLoading] = useState(true);
  const [untisSettingsSaving, setUntisSettingsSaving] = useState(false);
  const eigene = db?.quelle === "eigene";

  const loadUntisSettings = useCallback(async () => {
    setUntisSettingsLoading(true);
    try {
      const result = await getUntisNotificationAdminDataPortal();
      if (!result.ok) {
        setUntisSettingsError(result.error);
        return;
      }
      setUntisSettings(result.settings);
      setUntisDeliveries(result.deliveries);
      setUntisPreviews(result.previews);
      setUntisCredentialsConfigured(result.credentialsConfigured);
      setUntisSettingsError("");
    } catch {
      setUntisSettingsError("Untis-Einstellungen konnten nicht geladen werden.");
    } finally {
      setUntisSettingsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUntisSettings();
  }, [loadUntisSettings]);

  function changeRecipient(
    field: "secretariat" | "ssl" | "sl" | "emt" | "ipt" | "bbwq",
    value: string,
  ) {
    setUntisSettings((current) => {
      if (field === "secretariat" || field === "ssl" || field === "sl") {
        return { ...current, recipients: { ...current.recipients, [field]: value } };
      }
      return {
        ...current,
        recipients: {
          ...current.recipients,
          al: { ...current.recipients.al, [field]: value },
        },
      };
    });
  }

  async function saveUntisSettings() {
    setUntisSettingsSaving(true);
    setUntisSettingsError("");
    try {
      const result = await saveUntisNotificationSettingsPortal({ data: { settings: untisSettings } });
      if (!result.ok) {
        setUntisSettingsError(result.error);
        return;
      }
      toast.success("Untis-Benachrichtigungseinstellungen gespeichert.");
      await loadUntisSettings();
    } catch {
      setUntisSettingsError("Die Untis-Einstellungen konnten nicht gespeichert werden.");
    } finally {
      setUntisSettingsSaving(false);
    }
  }

  async function retryDelivery(delivery: UntisDelivery) {
    const confirmNoDelivery = delivery.status === "unknown";
    if (
      confirmNoDelivery &&
      !window.confirm(
        "Der Versandstatus ist unklar. Prüfe zuerst den Untis-Posteingang. Nur wenn dort keine Nachricht angekommen ist, darfst du hier erneut senden.",
      )
    ) {
      return;
    }
    try {
      const result = await retryUntisNotificationPortal({
        data: { id: delivery.id, confirmNoDelivery },
      });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      if (result.notificationWarning) toast.error(result.notificationWarning);
      else toast.success("Untis-Nachricht wurde erneut versendet.");
      await loadUntisSettings();
    } catch {
      toast.error("Der erneute Untis-Versand ist fehlgeschlagen.");
    }
  }

  async function sendTestMessage() {
    setUntisPending(true);
    setUntisError("");
    setUntisWarning("");
    try {
      const result = await sendUntisManualTestPortal({
        data: { recipientUserId, subject, content },
      });
      if (!result.ok) {
        setUntisError(result.error);
        return;
      }
      setConfirmed(false);
      toast.success(`Untis-Testnachricht an ${result.numberOfRecipients} Empfänger gesendet.`);
      if (result.logoutWarning) setUntisWarning(result.logoutWarning);
    } catch {
      setUntisError("Der Serveraufruf ist fehlgeschlagen. Prüfe die Verbindung und versuche es erneut.");
    } finally {
      setUntisPending(false);
    }
  }

  async function save() {
    setPending(true);
    setError("");
    const res = await usePortal.getState().saveDatabase(bezeichnung, notiz);
    setPending(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    toast.success("Angaben gespeichert.");
  }

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Datenbankverbindung"
        lede="Benutzer, Rollen und Anträge liegen in PostgreSQL. Die Verbindung wird über DATABASE_URL in der .env des App-Servers festgelegt."
      />
      <Panel>
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-pine-soft text-pine">
            <Database className="size-5" />
          </span>
          <div>
            <p className="font-semibold text-ink">
              {eigene ? "PostgreSQL-Datenbank verbunden" : "Datenbankverbindung nicht verfügbar"}
            </p>
            <p className="mt-1 text-sm text-muted">
              Bei eigenen App-Starts auf mehreren Rechnern muss in jeder .env dieselbe vollständige DATABASE_URL stehen.
              Die Angaben unten sind nur Bezeichnung und Notiz; sie ändern die Verbindung nicht.
            </p>
          </div>
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {(db?.tabellen ?? []).map((table) => (
            <div key={table.name} className="rounded-xl bg-paper px-3 py-3">
              <dt className="text-xs font-semibold tracking-wide text-muted uppercase">{table.name}</dt>
              <dd className="mt-1 font-display text-2xl font-semibold text-ink">{table.zeilen}</dd>
            </div>
          ))}
        </dl>
      </Panel>
      <Panel className="mt-4">
        <h2 className="font-display text-2xl font-semibold text-ink">Datenbestand beschreiben</h2>
        <p className="mt-1 text-sm text-muted">
          Diese Bezeichnung wird in der verbundenen Datenbank gespeichert. Für die Verbindung selbst ist ausschließlich DATABASE_URL in der .env maßgeblich.
        </p>
        <form
          className="mt-5 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <Field label="Anzeigename" hint="Pflicht, zum Beispiel BBZ Musterstadt">
            <TextInput
              value={bezeichnung}
              onChange={(event) => setBezeichnung(event.target.value)}
              placeholder="BBZ Musterstadt"
              maxLength={80}
            />
          </Field>
          <Field label="Notiz" hint="Optional. Wofür dieser Bestand gedacht ist.">
            <TextArea
              value={notiz}
              onChange={(event) => setNotiz(event.target.value)}
              rows={3}
              maxLength={280}
              placeholder="Produktivdaten Unterrichtsorganisation"
            />
          </Field>
          {error ? (
            <p className="rounded-lg bg-copper-soft px-3 py-2 text-sm text-copper" role="alert">
              {error}
            </p>
          ) : null}
          <Button type="submit" disabled={pending}>
            {pending ? "Wird gespeichert …" : "Angaben speichern"}
          </Button>
        </form>
      </Panel>
      <Panel className="mt-4">
        <h2 className="font-display text-2xl font-semibold text-ink">Demo-Protokoll – nur Vorschau, kein Versand</h2>
        <p className="mt-1 text-sm text-muted">
          Wenn die Untis-Automatik ausgeschaltet ist, protokolliert die App hier die Nachricht, die der jeweilige
          Antragsschritt normalerweise an die zuständige Rolle senden würde. Dafür wird weder Untis aufgerufen noch eine
          Nachricht verschickt. Die Vorschau wird bei neuen Antragsschritten erstellt.
        </p>
        {untisPreviews.length === 0 ? (
          <p className="mt-4 rounded-xl bg-paper p-4 text-sm text-muted">
            Noch keine Vorschauen vorhanden. Reiche einen Antrag ein oder führe einen Freigabeschritt aus; die erzeugte
            Nachricht erscheint anschließend hier.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {untisPreviews.map((preview) => (
              <li key={preview.id} className="rounded-xl bg-paper p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-ink">{preview.subject}</p>
                  <span className="rounded-full bg-sheet px-2.5 py-1 text-xs font-semibold text-muted">
                    Simulation · nicht gesendet
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {new Date(preview.createdAt).toLocaleString()} · Antrags-ID {preview.antragId}
                </p>
                <p className="mt-3 text-sm text-ink">
                  <span className="font-semibold">Vorgesehene Rolle:</span>{" "}
                  {preview.recipientLabels.join(", ") || "Keine passende Untis-Rolle"}
                </p>
                <p className="mt-1 text-sm text-ink">
                  <span className="font-semibold">Untis-User-IDs:</span>{" "}
                  {preview.recipientUserIds.length > 0
                    ? preview.recipientUserIds.join(", ")
                    : "Noch nicht zugeordnet"}
                </p>
                <p className="mt-3 whitespace-pre-wrap text-sm text-ink">{preview.content}</p>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      <Panel className="mt-4">
        <h2 className="font-display text-2xl font-semibold text-ink">Automatische Untis-Benachrichtigungen</h2>
        <p className="mt-1 text-sm text-muted">
          Die vorhandene Freigabereihenfolge bleibt unverändert. Bei einem neuen Schritt wird eine WebUntis-Postfachnachricht
          an die hinterlegten Rollen-IDs geschickt. E-Mail oder Push kann Untis abhängig von den Empfängereinstellungen
          zusätzlich auslösen, wird von dieser App aber nicht garantiert.
        </p>
        <form
          className="mt-5 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void saveUntisSettings();
          }}
        >
          <label className="flex items-start gap-3 text-sm text-ink">
            <input
              type="checkbox"
              checked={untisSettings.enabled}
              onChange={(event) =>
                setUntisSettings((current) => ({ ...current, enabled: event.target.checked }))
              }
              className="mt-1 accent-pine"
            />
            <span>Automatische Untis-Benachrichtigungen aktivieren</span>
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Tenant-ID">
              <TextInput
                inputMode="numeric"
                value={untisSettings.tenantId}
                onChange={(event) =>
                  setUntisSettings((current) => ({ ...current, tenantId: event.target.value }))
                }
                required
              />
            </Field>
            <Field label="Schuljahr-ID">
              <TextInput
                inputMode="numeric"
                value={untisSettings.schoolYearId}
                onChange={(event) =>
                  setUntisSettings((current) => ({ ...current, schoolYearId: event.target.value }))
                }
                required
              />
            </Field>
          </div>
          <p className="text-sm text-muted">
            {untisCredentialsConfigured
              ? "Das Server-Passwort ist konfiguriert."
              : "Das UNTIS_PASSWORD fehlt in der Server-.env; die Automatik kann erst danach aktiviert werden."}
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Sekretariat – Untis-User-IDs" hint="Mehrere IDs mit Komma oder Leerzeichen trennen.">
              <TextInput
                value={untisSettings.recipients.secretariat}
                onChange={(event) => changeRecipient("secretariat", event.target.value)}
                placeholder="z. B. 12345"
              />
            </Field>
            <Field label="Abteilungsleitung EMT – Untis-User-IDs">
              <TextInput
                value={untisSettings.recipients.al.emt}
                onChange={(event) => changeRecipient("emt", event.target.value)}
                placeholder="z. B. 12345"
              />
            </Field>
            <Field label="Abteilungsleitung IPT – Untis-User-IDs">
              <TextInput
                value={untisSettings.recipients.al.ipt}
                onChange={(event) => changeRecipient("ipt", event.target.value)}
                placeholder="z. B. 12345"
              />
            </Field>
            <Field label="Abteilungsleitung BBWQ – Untis-User-IDs">
              <TextInput
                value={untisSettings.recipients.al.bbwq}
                onChange={(event) => changeRecipient("bbwq", event.target.value)}
                placeholder="z. B. 12345"
              />
            </Field>
            <Field label="Stellvertretende Schulleitung – Untis-User-IDs">
              <TextInput
                value={untisSettings.recipients.ssl}
                onChange={(event) => changeRecipient("ssl", event.target.value)}
                placeholder="z. B. 12345"
              />
            </Field>
            <Field label="Schulleitung – Untis-User-IDs">
              <TextInput
                value={untisSettings.recipients.sl}
                onChange={(event) => changeRecipient("sl", event.target.value)}
                placeholder="z. B. 12345"
              />
            </Field>
          </div>
          {untisSettingsError ? (
            <p className="rounded-lg bg-copper-soft px-3 py-2 text-sm text-copper" role="alert">
              {untisSettingsError}
            </p>
          ) : null}
          <Button type="submit" disabled={untisSettingsLoading || untisSettingsSaving}>
            {untisSettingsSaving ? "Wird gespeichert …" : "Einstellungen speichern"}
          </Button>
        </form>
        <div className="mt-8 border-t border-line pt-5">
          <h3 className="font-semibold text-ink">Letzte Versandversuche</h3>
          {untisSettingsLoading ? <p className="mt-2 text-sm text-muted">Wird geladen …</p> : null}
          {!untisSettingsLoading && untisDeliveries.length === 0 ? (
            <p className="mt-2 text-sm text-muted">Noch keine automatischen Nachrichten.</p>
          ) : null}
          <ul className="mt-3 space-y-3">
            {untisDeliveries.map((delivery) => (
              <li key={delivery.id} className="rounded-xl bg-paper p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium text-ink">{delivery.subject}</p>
                  <span className="text-sm text-muted">{deliveryStatusLabel[delivery.status]}</span>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {new Date(delivery.createdAt).toLocaleString()} · {delivery.recipientCount} Empfänger
                </p>
                {delivery.error ? <p className="mt-2 text-sm text-copper">{delivery.error}</p> : null}
                {delivery.status === "pending" || delivery.status === "failed" || delivery.status === "unknown" ? (
                  <Button
                    className="mt-3"
                    tone="quiet"
                    onClick={() => void retryDelivery(delivery)}
                  >
                    {delivery.status === "unknown"
                      ? "Nach Prüfung erneut versuchen"
                      : delivery.status === "pending"
                        ? "Jetzt senden"
                        : "Erneut versuchen"}
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      </Panel>
      <Panel className="mt-4">
        <h2 className="font-display text-2xl font-semibold text-ink">WebUntis-Test nach Schul-Leitfaden</h2>
        <p className="mt-1 text-sm text-muted">
          Dieser manuelle Test verwendet den lokalen API_User und die im Schul-Leitfaden beschriebenen WebUntis-Endpunkte.
          Er sendet sofort eine echte Nachricht an genau eine Test-ID. Die Endpunkte sind intern und nicht offiziell
          dokumentiert; sie können sich durch WebUntis-Updates ändern. Die automatische Weiterleitung wird separat im obigen
          Bereich konfiguriert. Untis kann abhängig von den Empfängereinstellungen Push- oder E-Mail-Benachrichtigungen auslösen.
        </p>
        <form
          className="mt-5 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void sendTestMessage();
          }}
        >
          <Field label="Test-Empfänger-ID" hint="Laut Schul-Leitfaden zum Testen nur 37 oder 136 verwenden. Vorher Zustimmung prüfen.">
            <SelectInput value={recipientUserId} onChange={(event) => setRecipientUserId(event.target.value)} required>
              <option value="">Bitte auswählen</option>
              <option value="37">37</option>
              <option value="136">136</option>
            </SelectInput>
          </Field>
          <Field label="Betreff">
            <TextInput
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              maxLength={255}
              required
            />
          </Field>
          <Field label="Nachricht">
            <TextArea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              maxLength={16_000}
              rows={4}
              required
            />
          </Field>
          <label className="flex items-start gap-3 text-sm text-ink">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(event) => setConfirmed(event.target.checked)}
              className="mt-1 accent-pine"
            />
            <span>Ich habe die Zustimmung für diese Testnachricht und die Empfänger-ID geprüft.</span>
          </label>
          {untisError ? (
            <p className="rounded-lg bg-copper-soft px-3 py-2 text-sm text-copper" role="alert">
              {untisError}
            </p>
          ) : null}
          {untisWarning ? (
            <p className="rounded-lg bg-copper-soft px-3 py-2 text-sm text-copper" role="status">
              {untisWarning}
            </p>
          ) : null}
          <Button type="submit" disabled={untisPending || !confirmed}>
            {untisPending ? "Wird gesendet …" : "Echte Testnachricht senden"}
          </Button>
        </form>
      </Panel>
    </div>
  );
}
