import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ABTEILUNGEN, type AbteilungId, type Benutzer, fullName } from "@/lib/domain";
import { type UserInput, usePortal } from "@/lib/store";
import { Button, EmptyState, Field, Modal, PageHeader, Panel, SelectInput, TextInput } from "@/components/ui";
import { cn } from "@/components/ui-utils";

export const Route = createFileRoute("/_app/admin/benutzer")({
  component: BenutzerPage,
});

const empty: UserInput = {
  benutzername: "",
  passwort: "",
  vorname: "",
  nachname: "",
  email: "",
  rolleId: "r-lehrer",
  abteilungId: "emt",
};

function BenutzerPage() {
  const users = usePortal((s) => s.users);
  const roles = usePortal((s) => s.roles);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Benutzer | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<UserInput>(empty);
  const [remove, setRemove] = useState<Benutzer | null>(null);
  const [error, setError] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((user) => {
      const role = roles.find((item) => item.id === user.rolleId);
      return [user.benutzername, fullName(user), user.email, role?.bezeichnung ?? ""].join(" ").toLowerCase().includes(q);
    });
  }, [users, roles, query]);

  function openCreate() {
    setForm({ ...empty, rolleId: roles.find((item) => item.systemRole === "lehrer")?.id ?? roles[0]?.id ?? "" });
    setError("");
    setCreating(true);
  }

  function openEdit(user: Benutzer) {
    setForm({
      benutzername: user.benutzername,
      passwort: "",
      vorname: user.vorname,
      nachname: user.nachname,
      email: user.email,
      rolleId: user.rolleId,
      abteilungId: user.abteilungId,
    });
    setError("");
    setEditing(user);
  }

  const role = roles.find((item) => item.id === form.rolleId);
  const departmentRequired =
    role?.systemRole === "al" || role?.permissions.viewScope === "department";
  const needsDept = departmentRequired || role?.systemRole === "lehrer";
  const dialogOpen = creating || editing !== null;

  async function save() {
    const res = await usePortal.getState().saveUser(
      { ...form, abteilungId: needsDept ? form.abteilungId : null },
      editing?.id,
    );
    if (!res.ok) {
      setError(res.error);
      return;
    }
    toast.success(editing ? "Benutzer gespeichert." : "Benutzer angelegt.");
    setCreating(false);
    setEditing(null);
  }

  return (
    <div>
      <PageHeader title="Benutzerverwaltung" lede="Zugänge für Lehre, Leitung und Sekretariat. Neue Personen werden in der Datenbank gespeichert, nicht nur in diesem Browser.">
        <div className="flex flex-wrap gap-2">
          <TextInput
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Suche nach Benutzer …"
            aria-label="Benutzer suchen"
            className="w-full sm:w-64"
          />
          <Button onClick={openCreate}>Neuer Benutzer</Button>
        </div>
      </PageHeader>
      <Panel className="p-2 md:p-4">
        {visible.length === 0 ? (
          <EmptyState title="Niemand gefunden" text="Passen Sie die Suche an oder legen Sie einen Benutzer an." />
        ) : (
          <ul className="divide-y divide-line">
            {visible.map((user) => {
              const userRole = roles.find((item) => item.id === user.rolleId);
              const dept = user.abteilungId ? ABTEILUNGEN.find((item) => item.id === user.abteilungId)?.kuerzel : null;
              return (
                <li key={user.id} className="flex flex-wrap items-center gap-3 px-2 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{fullName(user)}</p>
                    <p className="text-sm text-muted">
                      {user.benutzername} · {userRole?.bezeichnung ?? "ohne Rolle"}
                      {dept ? ` · ${dept}` : ""}
                    </p>
                  </div>
                  <Button tone="quiet" onClick={() => openEdit(user)}>
                    Bearbeiten
                  </Button>
                  <Button tone="danger" onClick={() => setRemove(user)}>
                    Löschen
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      <Modal
        open={dialogOpen}
        onOpenChange={(open) => {
          if (!open) {
            setCreating(false);
            setEditing(null);
          }
        }}
        title={editing ? "Benutzer verwalten" : "Neuer Benutzer"}
        description="Benutzername, Rolle und – bei Abteilungsleitung – die Abteilung."
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Vorname">
              <TextInput value={form.vorname} onChange={(event) => setForm({ ...form, vorname: event.target.value })} />
            </Field>
            <Field label="Nachname">
              <TextInput value={form.nachname} onChange={(event) => setForm({ ...form, nachname: event.target.value })} />
            </Field>
          </div>
          <Field label="Benutzername">
            <TextInput
              value={form.benutzername}
              onChange={(event) => setForm({ ...form, benutzername: event.target.value })}
              autoComplete="off"
            />
          </Field>
          <Field label="E-Mail">
            <TextInput
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
            />
          </Field>
          <Field label="Passwort" hint={editing ? "Leer lassen, um das bisherige Passwort zu behalten." : undefined}>
            <TextInput
              type="text"
              value={form.passwort}
              onChange={(event) => setForm({ ...form, passwort: event.target.value })}
              autoComplete="new-password"
            />
          </Field>
          <Field label="Rolle">
            <SelectInput value={form.rolleId} onChange={(event) => setForm({ ...form, rolleId: event.target.value })}>
              {roles.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.bezeichnung}
                </option>
              ))}
            </SelectInput>
          </Field>
          {needsDept ? (
            <Field
              label="Abteilung"
              hint={departmentRequired ? "Für diese Rolle ist eine Abteilung erforderlich." : "Fachliche Heimat, optional für Lehrkräfte."}
            >
              <SelectInput
                value={form.abteilungId ?? ""}
                onChange={(event) =>
                  setForm({
                    ...form,
                    abteilungId: (event.target.value || null) as AbteilungId | null,
                  })
                }
              >
                <option value="">{departmentRequired ? "Bitte auswählen" : "Keine"}</option>
                {ABTEILUNGEN.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.kuerzel} · {item.name}
                  </option>
                ))}
              </SelectInput>
            </Field>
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
          <Button onClick={save}>Speichern</Button>
        </div>
      </Modal>

      <Modal
        open={remove !== null}
        onOpenChange={(open) => {
          if (!open) setRemove(null);
        }}
        title="Benutzer löschen?"
        description={remove ? `Wollen Sie den Nutzer „${fullName(remove)}“ löschen?` : ""}
      >
        <div className={cn("flex justify-end gap-2")}>
          <Button tone="quiet" onClick={() => setRemove(null)}>
            Abbrechen
          </Button>
          <Button
            tone="copper"
            onClick={() => {
              if (!remove) return;
              const id = remove.id;
              setRemove(null);
              void usePortal.getState().deleteUser(id).then((res) => {
                if (!res.ok) toast.error(res.error);
                else toast.success("Benutzer gelöscht.");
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
