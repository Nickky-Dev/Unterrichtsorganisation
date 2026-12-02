import { PIPELINE, pipelineIndex, pipelineMode, type AntragStatus } from "@/lib/domain";
import { cn } from "@/components/ui-utils";

export function Pipeline({ status }: { status: AntragStatus }) {
  const index = pipelineIndex(status);
  const mode = pipelineMode(status);
  return (
    <ol className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
      {PIPELINE.map((label, step) => {
        const done = mode === "done" || (mode === "run" && step < index) || (mode === "stopped" && step < index);
        const current = mode !== "done" && step === index;
        return (
          <li
            key={label}
            className={cn(
              "rounded-xl border px-3 py-2",
              current && "border-copper bg-copper-soft",
              done && !current && "border-pine/30 bg-pine-soft",
              !done && !current && "border-line bg-paper",
            )}
          >
            <span className="block text-xs font-semibold text-muted">{step + 1}</span>
            <span className={cn("block text-sm font-semibold", current ? "text-copper" : done ? "text-pine" : "text-muted")}>
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
