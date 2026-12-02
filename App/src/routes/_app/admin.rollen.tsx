import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import {
  defaultRolePermissions,
  type Capabilities,
  type Rolle,
  type RolePages,
  type RolePermissions,
  type RoleViewScope,
} from "@/lib/domain";
import { usePortal } from "@/lib/store";
import { Button, Field, Modal, PageHeader, Panel, SelectInput, TextArea, TextInput } from "@/components/ui";

export const Route = createFileRoute("/_app/admin/rollen")({
  component: RollenPage,
});

const PAGE_OPTIONS: { key: keyof RolePages; label: string }[] = [
  { key: "inbox", label: "Posteingang" },
  { key: "applications", label: "Anträge" },
  { key: "drafts", label: "Entwürfe" },
  { key: "own", label: "Eigene Anträge" },
  { key: "logs", label: "Logdaten" },
];

const ACTION_OPTIONS: { key: keyof Capabilities; label: string }[] = [
  { key: "editDraft", label: "Eigene Entwürfe bearbeiten" },
  { key: "withdraw", label: "Eigene Anträge zurückziehen" },
  { key: "saveK", label: "Feld K speichern" },
  { key: "signAl", label: "Als Abteilungsleitung abzeichnen" },
  { key: "reroute", label: "Anträge an andere Abteilungen umleiten" },
  { key: "signSsl", label: "Als stellvertretende Schulleitung abzeichnen" },
  { key: "approve", label: "Anträge genehmigen" },
  { key: "reject", label: "Anträge ablehnen" },
  { key: "rollbackSl", label: "Genehmigungen zurücknehmen" },
  { key: "rollbackSsl", label: "Rückgaben der stellvertretenden Schulleitung bearbeiten" },
  { key: "rollbackAl", label: "Rückgaben der Abteilungsleitung bearbeiten" },
  { key: "signSek", label: "Als Sekretariat abschließend abzeichnen" },
  { key: "kenntnis", label: "Ablehnungen zur Kenntnis nehmen" },
];

const VIEW_SCOPE_OPTIONS: { value: RoleViewScope; label: string }[] = [
  { value: "none", label: "Keine Anträge" },
  { value: "own", label: "Eigene Anträge" },
  { value: "department", label: "Eigene Abteilung" },
  { value: "all", label: "Alle Anträge" },
  { value: "completed", label: "Abgeschlossene und entschiedene Anträge" },
];

function RollenPage() {
  const roles = usePortal((s) => s.roles);
  const users = usePortal((s) => s.users);
  const [editing, setEditing] = useState<Rolle | null>(null);
  const [creating, setCreating] = useState(false);
  const [bezeichnung, setBezeichnung] = useState("");
  const [beschreibung, setBeschreibung] = useState("");
  const [permissions, setPermissions] = useState<RolePermissions>(() => defaultRolePermissions(null));
  const [remove, setRemove] = useState<Rolle | null>(null);
  const [error, setError] = useState("");
  const open = creating || editing !== null;

  function openCreate() {
    setBezeichnung("");
    setBeschreibung("");
    setPermissions(defaultRolePermissions(null));
    setError("");
    setCreating(true);
  }

  function openEdit(role: Rolle) {
    setBezeichnung(role.bezeichnung);
    setBeschreibung(role.beschreibung);
    setPermissions({
      ...role.permissions,
      pages: { ...role.permissions.pages },
      actions: { ...role.permissions.actions },
    });
    setError("");
    setEditing(role);
  }

  function closeEditor() {
    setCreating(false);
    setEditing(null);
    setError("");
  }

  const locked = editing?.systemRole === "admin";

  return (
    <div>
      <PageHeader
        title="Rollenverwaltung"
        lede="Seitenzugriffe, Datensicht und Workflow-Rechte lassen sich je Rolle festlegen. Der Administrator bleibt geschützt."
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
        description="Bezeichnung, Seitenzugriff und Berechtigungen dieser Rolle."
      >
        <div className="space-y-4">
          <Field label="Bezeichnung">
            <TextInput value={bezeichnung} onChange={(event) => setBezeichnung(event.target.value)} />
          </Field>
          <Field label="Beschreibung">
            <TextArea value={beschreibung} onChange={(event) => setBeschreibung(event.target.value)} rows={4} />
          </Field>
          <Field label="Sichtbare Anträge" hint="Begrenzt zusätzlich, welche Anträge die Rolle öffnen und bearbeiten kann.">
            <SelectInput
              value={permissions.viewScope}
              disabled={locked}
              onChange={(event) =>
                setPermissions((current) => ({ ...current, viewScope: event.target.value as RoleViewScope }))
              }
            >
              {VIEW_SCOPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </SelectInput>
          </Field>
          <fieldset disabled={locked} className="space-y-2">
            <legend className="mb-2 text-sm font-semibold">Seitenzugriff</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {PAGE_OPTIONS.map(({ key, label }) => (
                <label key={key} className="flex min-h-10 items-center gap-2 rounded-lg border border-line px-3 text-sm">
                  <input
                    type="checkbox"
                    className="size-4 accent-pine"
                    checked={permissions.pages[key]}
                    onChange={(event) =>
                      setPermissions((current) => ({
                        ...current,
                        pages: { ...current.pages, [key]: event.target.checked },
                      }))
                    }
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset disabled={locked} className="space-y-2">
            <legend className="mb-2 text-sm font-semibold">Antragsrechte</legend>
            <label className="flex min-h-10 items-center gap-2 rounded-lg border border-line px-3 text-sm">
              <input
                type="checkbox"
                className="size-4 accent-pine"
                checked={permissions.createAntrag}
                onChange={(event) =>
                  setPermissions((current) => ({ ...current, createAntrag: event.target.checked }))
                }
              />
              Anträge erstellen
            </label>
            <div className="grid gap-2 sm:grid-cols-2">
              {ACTION_OPTIONS.map(({ key, label }) => (
                <label key={key} className="flex min-h-10 items-center gap-2 rounded-lg border border-line px-3 text-sm">
                  <input
                    type="checkbox"
                    className="size-4 accent-pine"
                    checked={permissions.actions[key]}
                    onChange={(event) =>
                      setPermissions((current) => ({
                        ...current,
                        actions: { ...current.actions, [key]: event.target.checked },
                      }))
                    }
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          {locked ? (
            <p className="text-sm text-muted">Rechte der Administrator-Rolle können nicht geändert werden.</p>
          ) : null}
          {error ? <p className="rounded-lg bg-copper-soft px-3 py-2 text-sm text-copper">{error}</p> : null}
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button
            tone="quiet"
            onClick={closeEditor}
          >
            Abbrechen
          </Button>
          <Button
            onClick={() => {
              void usePortal.getState().saveRole({ bezeichnung, beschreibung, permissions }, editing?.id).then((res) => {
                if (!res.ok) {
                  setError(res.error);
                  return;
                }
                toast.success("Rolle gespeichert.");
                closeEditor();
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
