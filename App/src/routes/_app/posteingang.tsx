import { createFileRoute, Link } from "@tanstack/react-router";
import { formatWhen } from "@/lib/format";
import { usePortal, useSession } from "@/lib/store";
import { Button, EmptyState, PageHeader, Panel } from "@/components/ui";
import { cn } from "@/components/ui-utils";

export const Route = createFileRoute("/_app/posteingang")({
  component: PosteingangPage,
});

function PosteingangPage() {
  const { user } = useSession();
  const nachrichten = usePortal((s) => s.nachrichten);
  const mine = nachrichten
    .filter((item) => item.empfaengerId === user?.id)
    .sort((a, b) => b.erstelltAm.localeCompare(a.erstelltAm));
  const unread = mine.filter((item) => !item.gelesen).length;

  return (
    <div>
      <PageHeader
        title="Posteingang"
        lede={unread > 0 ? `${unread} ungelesene Nachricht${unread === 1 ? "" : "en"}.` : "Keine ungelesenen Nachrichten."}
      >
        {unread > 0 ? (
          <Button tone="quiet" onClick={() => void usePortal.getState().markAllGelesen()}>
            Alle gelesen
          </Button>
        ) : null}
      </PageHeader>
      <Panel className="p-2 md:p-3">
        {mine.length === 0 ? (
          <EmptyState title="Posteingang ist leer" text="Sobald ein Antrag Ihre Station erreicht, liegt die Nachricht hier." />
        ) : (
          <ul className="divide-y divide-line">
            {mine.map((item) => (
              <li key={item.id}>
                <Link
                  to="/nachrichten/$id"
                  params={{ id: item.id }}
                  className={cn(
                    "flex min-h-14 flex-col justify-center rounded-xl px-3 py-3 hover:bg-paper",
                    !item.gelesen && "bg-pine-soft/60",
                  )}
                >
                  <span className="flex items-center gap-2">
                    {!item.gelesen ? <span className="size-2 rounded-full bg-copper" aria-label="Ungelesen" /> : null}
                    <span className="font-semibold text-ink">{item.titel}</span>
                  </span>
                  <span className="mt-1 line-clamp-2 text-sm text-muted">{item.text}</span>
                  <span className="mt-1 text-xs text-muted">{formatWhen(item.erstelltAm)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
