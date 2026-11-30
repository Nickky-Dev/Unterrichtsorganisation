import { Link } from "@tanstack/react-router";
import { ChevronRight, Trash2 } from "lucide-react";
import type { Antrag } from "@/lib/domain";
import { abteilungOf } from "@/lib/domain";
import { formatDay, formatWhen } from "@/lib/format";
import { KMark, StatusPill } from "@/components/ui";

export function AntragRows({
  items,
  kind,
  onDelete,
}: {
  items: Antrag[];
  kind: "antrag" | "entwurf";
  onDelete?: (antrag: Antrag) => void;
}) {
  return (
    <ul className="divide-y divide-line">
      {items.map((antrag) => {
        const dept = abteilungOf(antrag.abteilungId);
        const title = antrag.titel.trim() || "Ohne Titel";
        return (
          <li key={antrag.id} className="flex items-stretch gap-2 py-1">
            <Link
              to={kind === "entwurf" ? "/entwuerfe/$id" : "/antraege/$id"}
              params={{ id: antrag.id }}
              className="flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-xl px-2 py-3 hover:bg-paper"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-muted">{antrag.nummer}</span>
                  <span className="rounded-full bg-paper px-2 py-0.5 text-xs font-semibold text-ink">{dept.kuerzel}</span>
                  {antrag.kFeld ? <KMark /> : null}
                </div>
                <p className="truncate font-semibold text-ink">{title}</p>
                <p className="truncate text-sm text-muted">
                  {antrag.anlass || "Anlass offen"}
                  {antrag.klasse ? ` · ${antrag.klasse}` : ""}
                  {antrag.datum ? ` · ${formatDay(antrag.datum)}` : ""}
                  {kind === "antrag" ? ` · ${antrag.erstellerName}` : ` · ${formatWhen(antrag.aktualisiertAm)}`}
                </p>
              </div>
              <StatusPill status={antrag.status} />
              <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden="true" />
            </Link>
            {onDelete ? (
              <button
                type="button"
                onClick={() => onDelete(antrag)}
                className="inline-flex size-11 shrink-0 items-center justify-center self-center rounded-lg text-copper hover:bg-copper-soft focus-visible:outline-2 focus-visible:outline-pine"
                aria-label={`${antrag.nummer} löschen`}
              >
                <Trash2 className="size-4" />
              </button>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
