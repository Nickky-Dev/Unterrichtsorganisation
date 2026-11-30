import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import type { Rolle } from "@/lib/domain";
import { usePortal } from "@/lib/store";
import { Button, Field, Modal, PageHeader, Panel, TextArea, TextInput } from "@/components/ui";

export const Route = createFileRoute("/_app/admin/rollen")({
  component: RollenPage,
});

function RollenPage() {
  const roles = usePortal((s) => s.roles);
  const users = usePortal((s) => s.users);
  const [editing, setEditing] = useState<Rolle | null>(null);
  const [creating, setCreating] = useState(false);
  const [bezeichnung, setBezeichnung] = useState("");
  const [beschreibung, setBeschreibung] = useState("");
  const [remove, setRemove] = useState<Rolle | null>(null);
  const [error, setError] = useState("");
  const open = creating || editing !== null;

  function openCreate() {
    setBezeichnung("");
    setBeschreibung("");
    setError("");
    setCreating(true);
  }

  function openEdit(role: Rolle) {
    setBezeichnung(role.bezeichnung);
    setBeschreibung(role.beschreibung);
    setError("");
    setEditing(role);
  }

  return (
    <div>
      <PageHeader
        title="Rollenverwaltung"
        lede="Die sechs Systemrollen tragen den Workflow. Zusätzliche Rollen sind nur Bezeichnungen ohne eigene Rechte."
      >
        <Button onClick={openCreate}>Neue Rolle</Button>
      </PageHeader>
      <Panel className="p-2 md:p-4">
        <ul className="divide-y divide-line">
          {roles.map((role) => {
            const count = users.filter((user) => user.rolleId === role.id).length;
            return (
              <li key={role.id} className="flex flex-wrap items-center gap-3 px-2 py-3">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">
                    {role.bezeichnung}
                    {role.systemRole ? (
                      <span className="ml-2 rounded-full bg-pine-soft px-2 py-0.5 text-xs font-semibold text-pine">System</span>
                    ) : null}
                  </p>
                  <p className="text-sm text-muted">{role.beschreibung || "Keine Beschreibung."}</p>
                  <p className="text-xs text-muted">{count} Benutzer</p>
                </div>
                <Button tone="quiet" onClick={() => openEdit(role)}>
                  Bearbeiten
                </Button>
                <Button tone="danger" onClick={() => setRemove(role)} disabled={role.systemRole !== null}>
                  Löschen
                </Button>
              </li>
            );
          })}
        </ul>
      </Panel>

      <Modal
        open={open}
        onOpenChange={(next) => {
          if (!next) {
            setCreating(false);
            setEditing(null);
          }
        }}
        title={editing ? "Rolle verwalten" : "Neue Rolle"}
        description="Bezeichnung und kurze Beschreibung der Aufgabe."
      >
        <div className="space-y-4">
          <Field label="Bezeichnung">
            <TextInput value={bezeichnung} onChange={(event) => setBezeichnung(event.target.value)} />
          </Field>
          <Field label="Beschreibung">
            <TextArea value={beschreibung} onChange={(event) => setBeschreibung(event.target.value)} rows={4} />
          </Field>
          {editing?.systemRole ? (
            <p className="text-sm text-muted">Systemrollen bleiben im Workflow, auch wenn Sie den Namen ändern.</p>
          ) : null}
          {error ? <p className="rounded-lg bg-copper-soft px-3 py-2 text-sm text-copper">{error}</p> : null}
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button
            tone="quiet"
            onClick={() => {
              setCreating(false);
              setEditing(null);
            }}
          >
            Abbrechen
          </Button>
          <Button
            onClick={() => {
              void usePortal.getState().saveRole({ bezeichnung, beschreibung }, editing?.id).then((res) => {
                if (!res.ok) {
                  setError(res.error);
                  return;
                }
                toast.success("Rolle gespeichert.");
                setCreating(false);
                setEditing(null);
              });
            }}
          >
            Speichern
          </Button>
        </div>
      </Modal>

      <Modal
        open={remove !== null}
        onOpenChange={(next) => {
          if (!next) setRemove(null);
        }}
        title="Rolle löschen?"
        description={remove ? `Wollen Sie die Rolle „${remove.bezeichnung}“ löschen?` : ""}
      >
        <div className="flex justify-end gap-2">
          <Button tone="quiet" onClick={() => setRemove(null)}>
            Abbrechen
          </Button>
          <Button
            tone="copper"
            onClick={() => {
              if (!remove) return;
              const id = remove.id;
              setRemove(null);
              void usePortal.getState().deleteRole(id).then((res) => {
                if (!res.ok) toast.error(res.error);
                else toast.success("Rolle gelöscht.");
              });
            }}
          >
            Löschen
          </Button>
        </div>
      </Modal>
    </div>
  );
}
