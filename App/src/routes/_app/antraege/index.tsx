import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { antraegeFor, matchesQuery } from "@/lib/domain";
import { usePortal, useSession } from "@/lib/store";
import { AntragRows } from "@/components/antrag-rows";
import { EmptyState, PageHeader, Panel, TextInput } from "@/components/ui";
import { cn } from "@/components/ui-utils";

export const Route = createFileRoute("/_app/antraege/")({
  component: AntraegePage,
});

function AntraegePage() {
  const { user, role } = useSession();
  const antraege = usePortal((s) => s.antraege);
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<"open" | "all">("open");
  const queueRole = role?.systemRole === "al" || role?.systemRole === "ssl" || role?.systemRole === "sl" || role?.systemRole === "sekretariat";

  const items = useMemo(() => {
    if (!user || !role) return [];
    const base = antraegeFor(user, role, antraege, queueRole ? scope : "own");
    return base.filter((item) => matchesQuery(item, query));
  }, [user, role, antraege, queueRole, scope, query]);

  const title = queueRole ? "Anträge" : "Meine Anträge";
  const lede = queueRole
    ? "Offen zeigt nur Vorgänge, die auf Sie warten. Alle zeigt die übrigen sichtbaren Anträge."
    : "Ihre abgeschickten Anträge. Zurückziehen geht nur, solange die Abteilungsleitung noch nicht abgezeichnet hat.";

  return (
    <div>
      <PageHeader title={title} lede={lede}>
        <TextInput
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Suche nach Titel, Nummer, Klasse …"
          aria-label="Anträge durchsuchen"
          className="w-full sm:w-72"
        />
      </PageHeader>
      {queueRole ? (
        <div className="mb-4 flex gap-2">
          {(
            [
              ["open", "Offen"],
              ["all", "Alle"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setScope(value)}
              className={cn(
                "h-11 rounded-full px-4 text-sm font-semibold",
                scope === value ? "bg-pine text-sheet" : "border border-line bg-sheet text-ink",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}
      <Panel className="p-2 md:p-4">
        {items.length === 0 ? (
          <EmptyState
            title="Keine Anträge"
            text={query ? "Nichts passt zur Suche." : "Hier liegt gerade nichts, was Sie bearbeiten müssen."}
          />
        ) : (
          <AntragRows items={items} kind="antrag" />
        )}
      </Panel>
    </div>
  );
}
