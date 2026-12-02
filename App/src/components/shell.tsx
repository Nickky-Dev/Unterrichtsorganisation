import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  FilePenLine,
  Inbox,
  LogOut,
  Menu,
  Plus,
  ScrollText,
  Shield,
  UserRound,
  Users,
  X,
  FolderOpen,
  Database,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import {
  ABTEILUNGEN,
  type AbteilungId,
  type Benutzer,
  type Rolle,
  canCreateAntrag,
  fullName,
  needsAction,
} from "@/lib/domain";
import { usePortal } from "@/lib/store";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button, Modal } from "@/components/ui";
import { buttonClass, cn } from "@/components/ui-utils";

const NAV = [
  { to: "/posteingang", label: "Posteingang", icon: Inbox },
  { to: "/antraege", label: "Anträge", icon: FolderOpen },
  { to: "/entwuerfe", label: "Entwürfe", icon: FilePenLine },
  { to: "/eigene", label: "Eigene Anträge", icon: UserRound },
  { to: "/log", label: "Logdaten", icon: ScrollText },
  { to: "/admin/benutzer", label: "Benutzerverwaltung", icon: Users },
  { to: "/admin/rollen", label: "Rollenverwaltung", icon: Shield },
  { to: "/admin/datenbank", label: "Datenbank", icon: Database },
] as const;

function allowedNav(sys: Rolle["systemRole"]) {
  return NAV.filter((item) => {
    if (item.to.startsWith("/admin")) return sys === "admin";
    if (item.to === "/log") return sys === "ssl" || sys === "sl";
    if (item.to === "/eigene") return sys === "al" || sys === "ssl" || sys === "sl";
    if (item.to === "/entwuerfe") return sys === "lehrer" || sys === "al" || sys === "ssl" || sys === "sl";
    if (item.to === "/antraege" || item.to === "/posteingang") return sys !== "admin";
    return false;
  });
}

export function Shell({
  user,
  role,
  children,
}: {
  user: Benutzer;
  role: Rolle;
  children: ReactNode;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const antraege = usePortal((s) => s.antraege);
  const nachrichten = usePortal((s) => s.nachrichten);
  const [open, setOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [dept, setDept] = useState<AbteilungId>("emt");
  const [resetOpen, setResetOpen] = useState(false);
  const unread = nachrichten.filter((item) => item.empfaengerId === user.id && !item.gelesen).length;
  const queue = antraege.filter((item) => needsAction(user, role, item)).length;
  const items = allowedNav(role.systemRole);
  const deptName = user.abteilungId ? ABTEILUNGEN.find((item) => item.id === user.abteilungId)?.kuerzel : null;

  async function startDraft() {
    const res = await usePortal.getState().createEntwurf(dept);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setCreateOpen(false);
    setOpen(false);
    void navigate({ to: "/entwuerfe/$id", params: { id: res.id } });
  }

  const nav = (
    <div className="flex h-full flex-col bg-sheet">
      <div className="border-b border-line px-5 py-5">
        <p className="font-display text-xl leading-tight font-semibold text-ink">TGBBZ 1</p>
      </div>
      <div className="px-4 py-4">
        <div className="rounded-xl bg-pine-soft px-3 py-3">
          <p className="font-semibold text-pine">{fullName(user)}</p>
          <p className="text-sm text-pine">
            {role.bezeichnung}
            {deptName ? ` · ${deptName}` : ""}
          </p>
        </div>
        {canCreateAntrag(role.systemRole) ? (
          <Button className="mt-3 w-full" onClick={() => setCreateOpen(true)}>
            <Plus className="size-4" />
            Neuer Antrag
          </Button>
        ) : null}
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {items.map((item) => {
          const active = pathname === item.to || pathname.startsWith(`${item.to}/`);
          const badge =
            item.to === "/posteingang" ? unread : item.to === "/antraege" ? queue : 0;
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold",
                active ? "bg-pine-soft text-pine" : "text-ink hover:bg-paper",
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span className="flex-1">{item.label}</span>
              {badge > 0 ? (
                <span className="inline-flex min-w-6 justify-center rounded-full bg-copper px-1.5 py-0.5 text-xs text-sheet">
                  {badge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-2 border-t border-line p-3">
        <ThemeToggle />
        {role.systemRole === "admin" ? (
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm text-muted hover:bg-paper"
          >
            Demodaten zurücksetzen
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => {
            void usePortal.getState().logout().then(() => navigate({ to: "/" }));
          }}
          className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-copper hover:bg-copper-soft"
        >
          <LogOut className="size-4" />
          Abmelden
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-paper md:grid md:h-screen md:grid-cols-[18rem_minmax(0,1fr)] md:overflow-hidden">
      <aside className="hidden border-r border-line md:block">{nav}</aside>
      <div className="md:h-screen md:overflow-y-auto">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-paper/95 px-4 py-3 backdrop-blur md:hidden">
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-xl border border-line bg-sheet"
            onClick={() => setOpen(true)}
            aria-label="Menü öffnen"
          >
            <Menu className="size-5" />
          </button>
          <p className="font-display text-lg font-semibold">TGBBZ 1</p>
        </header>
        <main className="px-4 py-6 md:px-10 md:py-8">{children}</main>
      </div>
      {open ? (
        <div className="fixed inset-0 z-40 md:hidden">
          <button type="button" className="absolute inset-0 bg-ink/40" aria-label="Menü schließen" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[min(100%-3rem,18rem)] shadow-lg">{nav}</div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="absolute top-3 right-3 inline-flex size-11 items-center justify-center rounded-xl bg-sheet"
            aria-label="Schließen"
          >
            <X className="size-5" />
          </button>
        </div>
      ) : null}
      <Modal
        open={createOpen}
        onOpenChange={setCreateOpen}
        title="Neuer Antrag"
        description="Für welche Abteilung wird der Antrag in der Datenbank angelegt?"
      >
        <div className="space-y-2">
          {ABTEILUNGEN.map((item) => (
            <label
              key={item.id}
              className={cn(
                "flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border px-3 py-3",
                dept === item.id ? "border-pine bg-pine-soft" : "border-line",
              )}
            >
              <input
                type="radio"
                name="abteilung"
                className="mt-1 accent-pine"
                checked={dept === item.id}
                onChange={() => setDept(item.id)}
              />
              <span>
                <span className="block font-semibold">{item.kuerzel}</span>
                <span className="block text-sm text-muted">{item.name}</span>
              </span>
            </label>
          ))}
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button tone="quiet" onClick={() => setCreateOpen(false)}>
            Abbrechen
          </Button>
          <button type="button" className={buttonClass()} onClick={startDraft}>
            Erstellen
          </button>
        </div>
      </Modal>
      <Modal
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Demodaten zurücksetzen?"
        description="Benutzer, Anträge und das Protokoll in der Datenbank werden auf den Ausgangsstand gesetzt. Der Name deiner Datenbank bleibt."
      >
        <div className="flex justify-end gap-2">
          <Button tone="quiet" onClick={() => setResetOpen(false)}>
            Abbrechen
          </Button>
          <Button
            tone="copper"
            onClick={() => {
              void usePortal.getState().resetDemo().then((res) => {
                setResetOpen(false);
                if (!res.ok) {
                  toast.error(res.error);
                  return;
                }
                toast.success("Demodaten in der Datenbank zurückgesetzt.");
                void navigate({ to: "/" });
              });
            }}
          >
            Zurücksetzen
          </Button>
        </div>
      </Modal>
    </div>
  );
}

export function BootScreen() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-paper px-6 text-center">
      <h1 className="font-display text-3xl font-semibold text-ink">TGBBZ 1</h1>
      <p className="mt-2 text-sm text-muted">Portal wird geladen …</p>
    </main>
  );
}
