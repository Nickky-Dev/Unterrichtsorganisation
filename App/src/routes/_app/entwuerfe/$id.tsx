import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { abteilungOf, type AntragForm, validateForm } from "@/lib/domain";
import { usePortal, useSession } from "@/lib/store";
import { AntragFields } from "@/components/antrag-fields";
import { Button, ConfirmDialog, PageHeader, Panel } from "@/components/ui";
import { buttonClass } from "@/components/ui-utils";

export const Route = createFileRoute("/_app/entwuerfe/$id")({
  component: EntwurfEditor,
});

function EntwurfEditor() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { user } = useSession();
  const antrag = usePortal((s) => s.antraege.find((item) => item.id === id));
  const [form, setForm] = useState<AntragForm | null>(null);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!antrag) return;
    setForm({
      anlass: antrag.anlass,
      titel: antrag.titel,
      beschreibung: antrag.beschreibung,
      klasse: antrag.klasse,
      datum: antrag.datum,
      raum: antrag.raum,
      stunden: antrag.stunden,
      partner: antrag.partner,
    });
  }, [antrag]);

  if (!antrag || !user || antrag.erstellerId !== user.id || antrag.status !== "entwurf") {
    return (
      <Panel>
        <h1 className="font-display text-3xl font-semibold">Entwurf nicht verfügbar</h1>
        <p className="mt-2 text-sm text-muted">Er gehört Ihnen nicht oder wurde schon abgeschickt.</p>
        <Link to="/entwuerfe" className={buttonClass("quiet", "mt-6")}>
          Zu den Entwürfen
        </Link>
      </Panel>
    );
  }

  const shown: AntragForm = form ?? {
    anlass: antrag.anlass,
    titel: antrag.titel,
    beschreibung: antrag.beschreibung,
    klasse: antrag.klasse,
    datum: antrag.datum,
    raum: antrag.raum,
    stunden: antrag.stunden,
    partner: antrag.partner,
  };

  const dept = abteilungOf(antrag.abteilungId);

  async function persist(): Promise<boolean> {
    const res = await usePortal.getState().updateEntwurf(id, shown);
    if (!res.ok) {
      setError(res.error);
      return false;
    }
    return true;
  }

  return (
    <div className="max-w-3xl">
      <Link to="/entwuerfe" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-pine">
        <ChevronLeft className="size-4" />
        Entwürfe
      </Link>
      <PageHeader title={`Entwurf ${antrag.nummer}`} lede={`${dept.kuerzel} · ${dept.name}. ${dept.hinweis}`} />
      <Panel>
        <AntragFields
          abteilungId={antrag.abteilungId}
          value={shown}
          onChange={(patch) => {
            setError("");
            setForm((current) => ({ ...(current ?? shown), ...patch }));
          }}
        />
        {error ? (
          <p className="mt-4 rounded-lg bg-copper-soft px-3 py-2 text-sm text-copper" role="alert">
            {error}
          </p>
        ) : null}
        <div className="mt-6 flex flex-wrap gap-2">
          <Button
            tone="danger"
            onClick={() => setConfirmDelete(true)}
          >
            Löschen
          </Button>
          <Button
            tone="quiet"
            onClick={() => {
              void persist().then((saved) => {
                if (saved) toast.success("Entwurf gespeichert.");
              });
            }}
          >
            Speichern
          </Button>
          <Button
            onClick={() => {
              void (async () => {
                if (!(await persist())) return;
                const current = usePortal.getState().antraege.find((item) => item.id === id);
                if (!current) return;
                const problem = validateForm(current);
                if (problem) {
                  setError(problem);
                  return;
                }
                const res = await usePortal.getState().submitEntwurf(id);
                if (!res.ok) {
                  setError(res.error);
                  return;
                }
                toast.success("Antrag abgeschickt.");
                void navigate({ to: "/antraege/$id", params: { id } });
              })();
            }}
          >
            Senden
          </Button>
        </div>
      </Panel>
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Entwurf ${antrag.nummer} löschen?`}
        body="Der Entwurf wird unwiderruflich entfernt."
        confirmLabel="Löschen"
        tone="copper"
        onConfirm={() => {
          void usePortal.getState().deleteEntwurf(id).then((res) => {
            if (!res.ok) toast.error(res.error);
            else {
              toast.success("Entwurf gelöscht.");
              void navigate({ to: "/entwuerfe" });
            }
          });
        }}
      />
    </div>
  );
}
