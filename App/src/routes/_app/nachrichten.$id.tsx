import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { ChevronLeft } from "lucide-react";
import { formatWhen } from "@/lib/format";
import { usePortal, useSession } from "@/lib/store";
import { PageHeader, Panel } from "@/components/ui";
import { buttonClass } from "@/components/ui-utils";

export const Route = createFileRoute("/_app/nachrichten/$id")({
  component: NachrichtPage,
});

function NachrichtPage() {
  const { id } = Route.useParams();
  const { user } = useSession();
  const nachricht = usePortal((s) => s.nachrichten.find((item) => item.id === id));

  useEffect(() => {
    if (nachricht && user && nachricht.empfaengerId === user.id && !nachricht.gelesen) {
      void usePortal.getState().markGelesen(nachricht.id);
    }
  }, [nachricht, user]);

  if (!nachricht || !user || nachricht.empfaengerId !== user.id) {
    return (
      <Panel>
        <h1 className="font-display text-3xl font-semibold">Nachricht nicht gefunden</h1>
        <p className="mt-2 text-sm text-muted">Sie gehört nicht zu Ihrem Posteingang.</p>
        <Link to="/posteingang" className={buttonClass("quiet", "mt-6")}>
          Zurück zum Posteingang
        </Link>
      </Panel>
    );
  }

  return (
    <div className="max-w-3xl">
      <Link to="/posteingang" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-pine">
        <ChevronLeft className="size-4" />
        Posteingang
      </Link>
      <PageHeader title={nachricht.titel} lede={formatWhen(nachricht.erstelltAm)} />
      <Panel>
        <p className="whitespace-pre-wrap text-base leading-relaxed">{nachricht.text}</p>
        {nachricht.antragId ? (
          <Link to="/antraege/$id" params={{ id: nachricht.antragId }} className={buttonClass("primary", "mt-6")}>
            Antrag öffnen
          </Link>
        ) : null}
      </Panel>
    </div>
  );
}
