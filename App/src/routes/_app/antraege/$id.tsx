import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  ABTEILUNGEN,
  abteilungOf,
  canView,
  capabilities,
  statusHint,
  type AbteilungId,
} from "@/lib/domain";
import { formatDay, formatWhen } from "@/lib/format";
import { usePortal, useSession } from "@/lib/store";
import { Pipeline } from "@/components/pipeline";
import {
  Button,
  ConfirmDialog,
  DoubleConfirm,
  Field,
  KMark,
  Modal,
  PageHeader,
  Panel,
  StatusPill,
  TextArea,
} from "@/components/ui";
import { buttonClass, cn } from "@/components/ui-utils";

export const Route = createFileRoute("/_app/antraege/$id")({
  component: AntragPage,
});

type DialogKey =
  | "withdraw"
  | "signAl"
  | "signSsl"
  | "signSek"
  | "approve"
  | "reject"
  | "rollback"
  | "kenntnis"
  | null;

function AntragPage() {
  const { id } = Route.useParams();
  const { user, role } = useSession();
  const antrag = usePortal((s) => s.antraege.find((item) => item.id === id));
  const allLogs = usePortal((s) => s.logs);
  const logs = allLogs.filter((item) => item.antragId === id);
  const [kFeld, setKFeld] = useState(false);
  const [dialog, setDialog] = useState<DialogKey>(null);
  const [rerouteOpen, setRerouteOpen] = useState(false);
  const [targetDept, setTargetDept] = useState<AbteilungId>("ipt");
  const [rerouteNote, setRerouteNote] = useState("");

  useEffect(() => {
    if (antrag) setKFeld(antrag.kFeld);
  }, [antrag]);

  if (!antrag || !user || !role || !canView(user, role, antrag)) {
    return (
      <Panel>
        <h1 className="font-display text-3xl font-semibold">Kein Zugriff</h1>
        <p className="mt-2 text-sm text-muted">Dieser Antrag ist für Ihre Rolle nicht sichtbar.</p>
        <Link to="/antraege" className={buttonClass("quiet", "mt-6")}>
          Zur Übersicht
        </Link>
      </Panel>
    );
  }

  const caps = capabilities(user, role, antrag);
  const dept = abteilungOf(antrag.abteilungId);
  const back =
    antrag.erstellerId === user.id && role.permissions.pages.own
      ? "/eigene"
      : role.permissions.pages.applications
        ? "/antraege"
        : role.permissions.pages.inbox
          ? "/posteingang"
          : role.permissions.pages.logs
            ? "/log"
            : "/entwuerfe";

  function run(
    result: Promise<{ ok: boolean; error?: string; notificationWarning?: string }>,
    success: string,
  ) {
    void result.then(
      (res) => {
        if (!res.ok) toast.error(res.error ?? "Das hat nicht geklappt.");
        else {
          toast.success(success);
          if (res.notificationWarning) toast.error(res.notificationWarning);
          setDialog(null);
          setRerouteOpen(false);
        }
      },
      () => toast.error("Die Datenbank ist gerade nicht erreichbar."),
    );
  }

  const facts = [
    ["Anlass", antrag.anlass || "—"],
    ["Klasse", antrag.klasse || "—"],
    ["Datum", antrag.datum ? formatDay(antrag.datum) : "—"],
    ["Antragsteller", antrag.erstellerName],
    ["Abteilung", `${dept.kuerzel} · ${dept.name}`],
  ];
  if (antrag.abteilungId === "emt") facts.push(["Stunden", antrag.stunden || "—"]);
  if (antrag.abteilungId === "ipt") facts.push(["Raum", antrag.raum || "—"]);
  if (antrag.abteilungId === "bbwq") facts.push(["Partner", antrag.partner || "—"]);

  return (
    <div className="max-w-5xl">
      <Link to={back} className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-pine">
        <ChevronLeft className="size-4" />
        Zurück
      </Link>
      <PageHeader title={antrag.titel || antrag.nummer} lede={`${antrag.nummer} · ${statusHint(antrag.status)}`}>
        <div className="flex items-center gap-2">
          {antrag.kFeld ? <KMark /> : null}
          <StatusPill status={antrag.status} />
        </div>
      </PageHeader>
      <Pipeline status={antrag.status} />
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="space-y-6">
          <Panel>
            <h2 className="font-display text-xl font-semibold">Formular</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs font-semibold tracking-wide text-muted uppercase">{label}</dt>
                  <dd className="mt-1 text-sm font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 whitespace-pre-wrap text-sm leading-relaxed">{antrag.beschreibung}</p>
          </Panel>
          <Panel>
            <h2 className="font-display text-xl font-semibold">Protokoll</h2>
            {logs.length === 0 ? (
              <p className="mt-3 text-sm text-muted">Zu diesem Antrag gibt es noch keinen Eintrag.</p>
            ) : (
              <ol className="mt-4 space-y-4">
                {logs.map((entry) => (
                  <li key={entry.id} className="border-l-2 border-pine pl-4">
                    <p className="text-sm font-semibold">{entry.aktion}</p>
                    <p className="text-xs text-muted">
                      {entry.benutzerName} · {formatWhen(entry.zeitpunkt)}
                    </p>
                    <p className="mt-1 text-sm">{entry.details}</p>
                  </li>
                ))}
              </ol>
            )}
          </Panel>
        </div>
        <aside className="space-y-4">
          <Panel>
            <h2 className="font-display text-xl font-semibold">Aktionen</h2>
            {antrag.erstellerId === user.id && antrag.status !== "entwurf" && !caps.withdraw ? (
              <p className="mt-3 text-sm text-muted">
                Zurückziehen ist nicht mehr möglich, weil die Abteilungsleitung bereits abgezeichnet hat oder der Vorgang abgeschlossen ist.
              </p>
            ) : null}
            {caps.saveK ? (
              <label className="mt-4 flex items-start gap-3 rounded-xl border border-line bg-paper p-3">
                <input
                  type="checkbox"
                  className="mt-1 size-4 accent-pine"
                  checked={kFeld}
                  onChange={(event) => setKFeld(event.target.checked)}
                />
                <span>
                  <span className="block text-sm font-semibold">Feld K neben Untis setzen</span>
                  <span className="block text-xs text-muted">Bei gesetztem Feld wird das Sekretariat extra informiert.</span>
                </span>
              </label>
            ) : (
              <p className="mt-3 text-sm">
                Feld K: {antrag.kFeld ? "gesetzt" : "nicht gesetzt"}
              </p>
            )}
            <div className="mt-4 flex flex-col gap-2">
              {caps.saveK ? (
                <Button
                  tone="quiet"
                  onClick={() => run(usePortal.getState().setKFeld(antrag.id, kFeld), "Gespeichert.")}
                >
                  Speichern
                </Button>
              ) : null}
              {caps.signAl ? <Button onClick={() => setDialog("signAl")}>Abzeichnen</Button> : null}
              {caps.reroute ? (
                <Button
                  tone="quiet"
                  onClick={() => {
                    const other = ABTEILUNGEN.find((item) => item.id !== antrag.abteilungId);
                    if (other) setTargetDept(other.id);
                    setRerouteNote("");
                    setRerouteOpen(true);
                  }}
                >
                  Umleiten
                </Button>
              ) : null}
              {caps.signSsl ? <Button onClick={() => setDialog("signSsl")}>Abzeichnen</Button> : null}
              {caps.approve ? <Button onClick={() => setDialog("approve")}>Genehmigen</Button> : null}
              {caps.reject ? (
                <Button tone="danger" onClick={() => setDialog("reject")}>
                  Ablehnen
                </Button>
              ) : null}
              {caps.signSek ? <Button onClick={() => setDialog("signSek")}>Abzeichnen</Button> : null}
              {caps.kenntnis ? <Button onClick={() => setDialog("kenntnis")}>Kenntnisnahme</Button> : null}
              {caps.withdraw ? (
                <Button tone="danger" onClick={() => setDialog("withdraw")}>
                  Zurückziehen
                </Button>
              ) : null}
              {caps.rollbackSl || caps.rollbackSsl || caps.rollbackAl ? (
                <Button tone="danger" onClick={() => setDialog("rollback")}>
                  {caps.rollbackSl ? "Genehmigung zurückziehen" : "Abzeichnung zurückziehen"}
                </Button>
              ) : null}
              {!caps.saveK &&
              !caps.signAl &&
              !caps.reroute &&
              !caps.signSsl &&
              !caps.approve &&
              !caps.signSek &&
              !caps.kenntnis &&
              !caps.withdraw &&
              !caps.rollbackSl &&
              !caps.rollbackSsl &&
              !caps.rollbackAl ? (
                <p className="text-sm text-muted">Für Sie gibt es an diesem Antrag gerade nichts zu entscheiden.</p>
              ) : null}
            </div>
          </Panel>
        </aside>
      </div>

      <DoubleConfirm
        open={dialog === "signAl" || dialog === "signSsl" || dialog === "signSek"}
        onOpenChange={(open) => {
          if (!open) setDialog(null);
        }}
        title={dialog === "signSek" ? "Antrag doppelt abzeichnen?" : "Antrag abzeichnen?"}
        step1={
          dialog === "signSek"
            ? "Wollen Sie diesen Antrag als Sekretariat abzeichnen?"
            : "Wollen Sie diesen Antrag abzeichnen?"
        }
        step2="Bitte bestätigen Sie die Abzeichnung ein zweites Mal. Der Schritt wird protokolliert."
        confirmLabel="Endgültig abzeichnen"
        onConfirm={(bemerkung) => {
          const api = usePortal.getState();
          if (dialog === "signAl") run(api.signAl(antrag.id, bemerkung, kFeld), "Abgezeichnet.");
          if (dialog === "signSsl") run(api.signSsl(antrag.id, bemerkung), "Abgezeichnet.");
          if (dialog === "signSek") run(api.signSek(antrag.id, bemerkung), "Vom Sekretariat abgezeichnet.");
        }}
      />
      <ConfirmDialog
        open={dialog === "approve"}
        onOpenChange={(open) => !open && setDialog(null)}
        title="Antrag genehmigen?"
        body="Wollen Sie diesen Antrag genehmigen? Danach zeichnet das Sekretariat ab."
        confirmLabel="Genehmigen"
        onConfirm={(bemerkung) => run(usePortal.getState().approve(antrag.id, bemerkung), "Genehmigt.")}
      />
      <ConfirmDialog
        open={dialog === "reject"}
        onOpenChange={(open) => !open && setDialog(null)}
        title="Antrag ablehnen?"
        body="Wollen Sie diesen Antrag ablehnen? Die Abteilungsleitung wird zur Kenntnisnahme gebeten."
        confirmLabel="Ablehnen"
        tone="copper"
        onConfirm={(bemerkung) => run(usePortal.getState().reject(antrag.id, bemerkung), "Abgelehnt.")}
      />
      <ConfirmDialog
        open={dialog === "withdraw"}
        onOpenChange={(open) => !open && setDialog(null)}
        title="Antrag zurückziehen?"
        body="Der Antrag wird archiviert, weil die Abteilungsleitung noch nicht abgezeichnet hat."
        confirmLabel="Zurückziehen"
        tone="copper"
        onConfirm={(bemerkung) => run(usePortal.getState().withdraw(antrag.id, bemerkung), "Zurückgezogen.")}
      />
      <ConfirmDialog
        open={dialog === "rollback"}
        onOpenChange={(open) => !open && setDialog(null)}
        title="Rückabwicklung"
        body={
          caps.rollbackSl
            ? "Die Genehmigung wird zurückgenommen. Als Nächstes zieht die stellvertretende Schulleitung ihre Abzeichnung zurück."
            : caps.rollbackSsl
              ? "Ihre Abzeichnung wird zurückgenommen. Danach ist die Abteilungsleitung an der Reihe."
              : "Ihre Abzeichnung wird zurückgenommen. Der Antrag wird mit der vollständigen Historie archiviert."
        }
        confirmLabel="Zurücknehmen"
        tone="copper"
        onConfirm={(bemerkung) => run(usePortal.getState().rollback(antrag.id, bemerkung), "Rückabwicklung fortgesetzt.")}
      />
      <ConfirmDialog
        open={dialog === "kenntnis"}
        onOpenChange={(open) => !open && setDialog(null)}
        title="Kenntnisnahme bestätigen?"
        body="Sie bestätigen, dass die Abteilungsleitung über die Ablehnung informiert ist."
        confirmLabel="Kenntnis genommen"
        onConfirm={() => run(usePortal.getState().kenntnis(antrag.id), "Kenntnisnahme gespeichert.")}
      />
      <Modal
        open={rerouteOpen}
        onOpenChange={setRerouteOpen}
        title="Antrag umleiten?"
        description="Wollen Sie den Antrag zur folgenden Abteilung umleiten?"
      >
        <div className="space-y-2">
          {ABTEILUNGEN.map((item) => {
            const current = item.id === antrag.abteilungId;
            return (
              <label
                key={item.id}
                className={cn(
                  "flex min-h-11 items-center gap-3 rounded-xl border px-3 py-3",
                  current ? "border-line opacity-50" : targetDept === item.id ? "border-pine bg-pine-soft" : "border-line",
                )}
              >
                <input
                  type="radio"
                  name="ziel"
                  disabled={current}
                  checked={!current && targetDept === item.id}
                  onChange={() => setTargetDept(item.id)}
                  className="accent-pine"
                />
                <span>
                  <span className="block font-semibold">{item.kuerzel}</span>
                  <span className="block text-sm text-muted">{current ? "Aktuelle Abteilung" : item.name}</span>
                </span>
              </label>
            );
          })}
        </div>
        <Field label="Bemerkung für das Protokoll" hint="Optional">
          <TextArea value={rerouteNote} onChange={(event) => setRerouteNote(event.target.value)} rows={3} />
        </Field>
        <div className="mt-5 flex justify-end gap-2">
          <Button tone="quiet" onClick={() => setRerouteOpen(false)}>
            Abbrechen
          </Button>
          <Button
            onClick={() =>
              run(usePortal.getState().reroute(antrag.id, targetDept, rerouteNote), "Antrag umgeleitet.")
            }
          >
            Umleiten
          </Button>
        </div>
      </Modal>
    </div>
  );
}
