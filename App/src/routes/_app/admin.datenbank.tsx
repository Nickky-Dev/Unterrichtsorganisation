import { createFileRoute } from "@tanstack/react-router";
import { Database } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { usePortal } from "@/lib/store";
import { Button, Field, PageHeader, Panel, TextArea, TextInput } from "@/components/ui";

export const Route = createFileRoute("/_app/admin/datenbank")({
  component: DatenbankPage,
});

function DatenbankPage() {
  const db = usePortal((s) => s.db);
  const [bezeichnung, setBezeichnung] = useState(db?.bezeichnung ?? "");
  const [notiz, setNotiz] = useState(db?.notiz ?? "");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const eigene = db?.quelle === "eigene";

  async function save() {
    setPending(true);
    setError("");
    const res = await usePortal.getState().saveDatabase(bezeichnung, notiz);
    setPending(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    toast.success("Datenbank eingetragen.");
  }

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Datenbank"
        lede="Hier trägst du deine Datenbank ein. Benutzer, Rollen und Anträge werden dort gespeichert — nicht nur in diesem Browser."
      />
      <Panel>
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-pine-soft text-pine">
            <Database className="size-5" />
          </span>
          <div>
            <p className="font-semibold text-ink">{eigene ? "Eigene Datenbank verbunden" : "Vorschau-Datenbank aktiv"}</p>
            <p className="mt-1 text-sm text-muted">
              {eigene
                ? "Die veröffentlichte App schreibt in deine Datenbank. Name und Notiz unten gehören zu diesem Datenbestand."
                : "Solange die App noch nicht veröffentlicht ist, liegt alles in einer eingebauten Postgres-Datenbank. Nach dem Veröffentlichen wird deine eigene Datenbank automatisch verbunden. Den Namen trägst du hier ein."}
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
        <h2 className="font-display text-2xl font-semibold text-ink">Datenbank eintragen</h2>
        <p className="mt-1 text-sm text-muted">
          Zum Beispiel der Name deiner Schule. Neue Kollegen legst du danach unter Benutzerverwaltung an — die landen in derselben Datenbank.
        </p>
        <form
          className="mt-5 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <Field label="Name der Datenbank" hint="Pflicht, zum Beispiel BBZ Musterstadt">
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
            {pending ? "Wird gespeichert …" : "Datenbank eintragen"}
          </Button>
        </form>
      </Panel>
    </div>
  );
}
