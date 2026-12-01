import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { abteilungOf, fullName, homeFor } from "@/lib/domain";
import { usePortal, usePortalReady, useSession } from "@/lib/store";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button, TextInput } from "@/components/ui";

export const Route = createFileRoute("/")({
  component: LoginPage,
});

const STEPS = [
  "Lehrkraft stellt den Antrag. Er liegt sofort in der Datenbank.",
  "Die Abteilungsleitung zeichnet zweifach ab, setzt Feld K oder leitet um.",
  "Die stellvertretende Schulleitung zeichnet zweifach ab.",
  "Die Schulleitung genehmigt oder lehnt ab.",
  "Das Sekretariat zeichnet ab. Danach ist der Antrag abgeschlossen.",
];

function LoginPage() {
  const ready = usePortalReady();
  const navigate = useNavigate();
  const { user, role } = useSession();
  const directory = usePortal((s) => s.directory);
  const loadError = usePortal((s) => s.loadError);
  const [benutzername, setBenutzername] = useState("");
  const [passwort, setPasswort] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ready || !user || !role) return;
    void navigate({ to: homeFor(role.systemRole), replace: true });
  }, [ready, user, role, navigate]);

  async function enter(name: string, password: string) {
    const res = await usePortal.getState().login(name, password);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setError("");
    void navigate({ to: res.to });
  }

  return (
    <div className="min-h-screen bg-paper">
      <header className="bg-pine px-5 py-8 text-sheet md:hidden">
        <h1 className="font-display text-3xl leading-tight font-semibold">TGBBZ 1</h1>
        <p className="mt-2 max-w-sm text-sm text-sheet/85">
          Anträge vom Stellen bis zur Abzeichnung im Sekretariat — gespeichert in der Datenbank.
        </p>
      </header>
      <div className="md:grid md:min-h-screen md:grid-cols-2">
        <section className="hidden flex-col justify-between bg-pine px-12 py-16 text-sheet md:flex">
          <div>
            <h1 className="max-w-md font-display text-5xl leading-none font-semibold text-balance">
              TGBBZ 1
            </h1>
            <p className="mt-4 max-w-md text-lg text-sheet/85">
              Ein Vorgang, fünf Stationen. Jede Abzeichnung wird protokolliert.
            </p>
          </div>
          <ol className="mt-10 max-w-md space-y-4">
            {STEPS.map((step, index) => (
              <li key={step} className="flex gap-4">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sheet/15 font-semibold">
                  {index + 1}
                </span>
                <span className="pt-1 text-sm leading-relaxed text-sheet/90">{step}</span>
              </li>
            ))}
          </ol>
          <p className="mt-10 max-w-md text-sm text-sheet/70">
            Eine Genehmigung kann die Schulleitung zurücknehmen, solange das Sekretariat noch nicht abgezeichnet hat.
            Danach wandert die Rückabwicklung über Stellvertretung und Abteilungsleitung ins Archiv.
          </p>
        </section>
        <section className="flex items-center px-5 py-8 md:px-12">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-5 flex justify-end">
              <ThemeToggle compact />
            </div>
            <h2 className="font-display text-3xl font-semibold text-ink">Anmelden</h2>
            <p className="mt-2 text-sm text-muted">
              Zugänge liegen in der Datenbank. Nach der Anmeldung als Administration trägst du den Namen deiner Datenbank ein und legst echte Benutzer an.
            </p>
            <form
              className="mt-6 space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                enter(benutzername, passwort);
              }}
            >
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">Benutzername</span>
                <TextInput
                  autoComplete="username"
                  value={benutzername}
                  onChange={(event) => setBenutzername(event.target.value)}
                  placeholder="z. B. lehrer"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 flex items-center justify-between text-sm font-semibold">
                  Passwort
                  <button type="button" className="font-semibold text-pine" onClick={() => setShow((value) => !value)}>
                    {show ? "Verbergen" : "Anzeigen"}
                  </button>
                </span>
                <TextInput
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
                  value={passwort}
                  onChange={(event) => setPasswort(event.target.value)}
                />
              </label>
              {error ? (
                <p className="rounded-lg bg-copper-soft px-3 py-2 text-sm text-copper" role="alert">
                  {error}
                </p>
              ) : null}
              <Button type="submit" className="w-full">
                Anmelden
              </Button>
            </form>
            <div className="mt-8">
              <p className="text-sm font-semibold text-ink">Demozugänge</p>
              <p className="mt-1 text-sm text-muted">Zum Ausprobieren. Echte Konten legt die Administration danach in der Datenbank an.</p>
              {loadError ? (
                <p className="mt-3 rounded-lg bg-copper-soft px-3 py-2 text-sm text-copper" role="alert">
                  {loadError}
                </p>
              ) : null}
              <div className="mt-3 grid grid-cols-2 gap-2">
                {directory.map((account) => {
                  const dept = account.abteilungId ? abteilungOf(account.abteilungId).kuerzel : null;
                  return (
                    <button
                      key={account.benutzername}
                      type="button"
                      disabled={!ready}
                      onClick={() => enter(account.benutzername, account.passwort)}
                      className="min-h-11 rounded-xl border border-line bg-sheet px-3 py-2 text-left hover:border-pine hover:bg-pine-soft disabled:opacity-50"
                    >
                      <span className="block text-xs text-muted">
                        {account.rolle}
                        {dept ? ` · ${dept}` : ""}
                      </span>
                      <span className="block text-sm font-semibold text-ink">{fullName(account)}</span>
                      <span className="block font-mono text-xs text-muted">
                        {account.benutzername} · {account.passwort}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
