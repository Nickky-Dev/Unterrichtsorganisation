import { format, isToday, isYesterday, parseISO } from "date-fns";
import { de } from "date-fns/locale";

export function formatWhen(iso: string): string {
  const d = parseISO(iso);
  if (Number.isNaN(d.getTime())) return iso;
  if (isToday(d)) return `Heute, ${format(d, "HH:mm", { locale: de })}`;
  if (isYesterday(d)) return `Gestern, ${format(d, "HH:mm", { locale: de })}`;
  return format(d, "d. MMM yyyy, HH:mm", { locale: de });
}

export function formatDay(value: string): string {
  if (!value) return "—";
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const d = dateOnly
    ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]))
    : parseISO(value);
  if (Number.isNaN(d.getTime())) return value;
  return format(d, "d. MMMM yyyy", { locale: de });
}
