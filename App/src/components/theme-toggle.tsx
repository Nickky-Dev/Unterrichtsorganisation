import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme-context";
import { cn } from "@/components/ui-utils";

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, toggleTheme } = useTheme();
  const dark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-pressed={dark}
      aria-label={dark ? "Tagmodus aktivieren" : "Nachtmodus aktivieren"}
      className={cn(
        "flex items-center gap-3 rounded-xl border border-line bg-paper text-left transition-colors hover:border-pine/50",
        dark ? "hover:bg-paper" : "hover:bg-pine-soft",
        compact ? "min-h-11 px-2.5" : "min-h-14 w-full px-3",
      )}
    >
      <span
        className={cn(
          "grid shrink-0 place-items-center rounded-lg bg-pine-soft text-pine",
          compact ? "size-8" : "size-9",
        )}
      >
        {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-ink">Nachtmodus</span>
        {!compact ? (
          <span className="block text-xs text-muted">
            {dark ? "Eingeschaltet" : "Dunkles Design aktivieren"}
          </span>
        ) : null}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "flex h-6 w-11 shrink-0 items-center rounded-full p-1 transition-colors",
          dark ? "bg-pine" : "bg-line",
        )}
      >
        <span
          className={cn(
            "size-4 rounded-full bg-sheet shadow-sm transition-transform",
            dark && "translate-x-5",
          )}
        />
      </span>
    </button>
  );
}
