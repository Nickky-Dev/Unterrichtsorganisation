import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { abteilungOf, statusLabel, type Antrag } from "@/lib/domain";
import { downloadCsv } from "@/lib/csv";
import { formatWhen } from "@/lib/format";
import { usePortal } from "@/lib/store";
import { Button, EmptyState, PageHeader, Panel, TextInput } from "@/components/ui";

export const Route = createFileRoute("/_app/log")({
  component: LogPage,
});

function rowForAntrag(antrag: Antrag): string[] {
  const dept = abteilungOf(antrag.abteilungId);
  return [
    antrag.nummer,
    antrag.titel,
    antrag.anlass,
    dept.kuerzel,
    antrag.klasse,
    antrag.erstellerName,
    statusLabel(antrag.status),
    antrag.kFeld ? "ja" : "nein",
    antrag.erstelltAm,
    antrag.aktualisiertAm,
  ];
}

function LogPage() {
  const logs = usePortal((s) => s.logs);
  const antraege = usePortal((s) => s.antraege);
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter((item) =>
      [item.aktion, item.benutzerName, item.details, item.antragNummer ?? ""].join(" ").toLowerCase().includes(q),
    );
  }, [logs, query]);

  return (
    <div>
      <PageHeader
        title="Logdaten"
        lede="Jede Anmeldung, Abzeichnung und Entscheidung bleibt hier stehen. Abgeschlossene Vorgänge werden nicht überschrieben."
      >
        <div className="flex flex-wrap gap-2">
          <Button
            tone="quiet"
            onClick={() =>
              downloadCsv("logdaten.csv", [
                ["Zeitpunkt", "Benutzer", "Aktion", "Antrag", "Details"],
                ...logs.map((item) => [
                  item.zeitpunkt,
                  item.benutzerName,
                  item.aktion,
                  item.antragNummer ?? "",
                  item.details,
                ]),
              ])
            }
          >
            Logdaten exportieren
          </Button>
          <Button
            onClick={() => {
              const header = [
                "Nummer",
                "Titel",
                "Anlass",
                "Abteilung",
                "Klasse",
                "Antragsteller",
                "Status",
                "Feld K",
                "Erstellt",
                "Aktualisiert",
                "Logzeit",
                "Logbenutzer",
                "Logaktion",
                "Logdetails",
              ];
              const rows = [header];
              for (const antrag of antraege) {
                const related = logs.filter((item) => item.antragId === antrag.id);
                if (related.length === 0) {
                  rows.push([...rowForAntrag(antrag), "", "", "", ""]);
                } else {
                  for (const item of related) {
                    rows.push([
                      ...rowForAntrag(antrag),
                      item.zeitpunkt,
                      item.benutzerName,
                      item.aktion,
                      item.details,
                    ]);
                  }
                }
              }
              downloadCsv("antraege-mit-logdaten.csv", rows);
            }}
          >
            Anträge mit Logdaten
          </Button>
        </div>
      </PageHeader>
      <div className="mb-4">
        <TextInput
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Protokoll durchsuchen …"
          aria-label="Logdaten durchsuchen"
          className="w-full sm:w-80"
        />
      </div>
      <Panel className="p-2 md:p-4">
        {filtered.length === 0 ? (
          <EmptyState title="Keine Einträge" text="Das Protokoll ist leer oder die Suche trifft nichts." />
        ) : (
          <ul className="divide-y divide-line">
            {filtered.map((item) => (
              <li key={item.id} className="px-2 py-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-semibold">{item.aktion}</p>
                  <p className="text-xs text-muted">{formatWhen(item.zeitpunkt)}</p>
                </div>
                <p className="text-sm text-muted">
                  {item.benutzerName}
                  {item.antragId && item.antragNummer ? (
                    <>
                      {" · "}
                      <Link to="/antraege/$id" params={{ id: item.antragId }} className="font-semibold text-pine">
                        {item.antragNummer}
                      </Link>
                    </>
                  ) : null}
                </p>
                <p className="mt-1 text-sm">{item.details}</p>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
