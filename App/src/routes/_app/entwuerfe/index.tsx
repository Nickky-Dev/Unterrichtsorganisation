import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import type { Antrag } from "@/lib/domain";
import { usePortal, useSession } from "@/lib/store";
import { AntragRows } from "@/components/antrag-rows";
import { ConfirmDialog, EmptyState, PageHeader, Panel } from "@/components/ui";

export const Route = createFileRoute("/_app/entwuerfe/")({
  component: EntwuerfePage,
});

function EntwuerfePage() {
  const { user } = useSession();
  const antraege = usePortal((s) => s.antraege);
  const [target, setTarget] = useState<Antrag | null>(null);
  const drafts = antraege
    .filter((item) => item.erstellerId === user?.id && item.status === "entwurf")
    .sort((a, b) => b.aktualisiertAm.localeCompare(a.aktualisiertAm));

  return (
    <div>
      <PageHeader
        title="Entwürfe"
        lede="Gespeicherte Anträge, die noch nicht abgeschickt wurden. Zurückziehen ist danach nur bis zur Abzeichnung der Abteilungsleitung möglich."
      />
      <Panel className="p-2 md:p-4">
        {drafts.length === 0 ? (
          <EmptyState title="Keine Entwürfe" text="Über „Neuer Antrag“ legen Sie ein Formular für EMT, IPT oder BBWQ an." />
        ) : (
          <AntragRows items={drafts} kind="entwurf" onDelete={setTarget} />
        )}
      </Panel>
      <ConfirmDialog
        open={target !== null}
        onOpenChange={(open) => {
          if (!open) setTarget(null);
        }}
        title={target ? `Entwurf ${target.nummer} löschen?` : "Löschen"}
        body="Der Entwurf wird entfernt. Abgeschickte Anträge bleiben unberührt."
        confirmLabel="Löschen"
        tone="copper"
        onConfirm={() => {
          if (!target) return;
          const id = target.id;
          setTarget(null);
          void usePortal.getState().deleteEntwurf(id).then((res) => {
            if (!res.ok) toast.error(res.error);
            else toast.success("Entwurf gelöscht.");
          });
        }}
      />
    </div>
  );
}
