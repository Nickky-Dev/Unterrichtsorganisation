import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { antraegeFor, matchesQuery } from "@/lib/domain";
import { usePortal, useSession } from "@/lib/store";
import { AntragRows } from "@/components/antrag-rows";
import { EmptyState, PageHeader, Panel, TextInput } from "@/components/ui";

export const Route = createFileRoute("/_app/eigene")({
  component: EigenePage,
});

function EigenePage() {
  const { user, role } = useSession();
  const antraege = usePortal((s) => s.antraege);
  const [query, setQuery] = useState("");
  const items = useMemo(() => {
    if (!user || !role) return [];
    return antraegeFor(user, role, antraege, "own").filter((item) => matchesQuery(item, query));
  }, [user, role, antraege, query]);

  return (
    <div>
      <PageHeader
        title="Eigene Anträge"
        lede="Anträge, die Sie selbst gestellt haben. Die Prüfung läuft über die Abteilung, nicht über Ihre Leitungsrolle."
      >
        <TextInput
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Suche …"
          aria-label="Eigene Anträge durchsuchen"
          className="w-full sm:w-64"
        />
      </PageHeader>
      <Panel className="p-2 md:p-4">
        {items.length === 0 ? (
          <EmptyState title="Noch keine eigenen Anträge" text="Entwürfe finden Sie unter Entwürfe, abgeschickte Anträge erscheinen hier." />
        ) : (
          <AntragRows items={items} kind="antrag" />
        )}
      </Panel>
    </div>
  );
}
