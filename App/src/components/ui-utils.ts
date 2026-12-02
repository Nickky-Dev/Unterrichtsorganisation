import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const tones = {
  primary: "bg-pine text-sheet hover:bg-pine-deep",
  quiet: "border border-line bg-sheet text-ink hover:bg-paper",
  copper: "bg-copper text-sheet hover:bg-copper/90",
  danger: "border border-line bg-sheet text-copper hover:bg-copper-soft",
  ghost: "text-ink hover:bg-paper",
} as const;

export type ButtonTone = keyof typeof tones;

export function buttonClass(tone: ButtonTone = "primary", className?: string) {
  return cn(
    "inline-flex h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine",
    "disabled:pointer-events-none disabled:opacity-40",
    tones[tone],
    className,
  );
}

export const fieldClass =
  "w-full rounded-lg border border-line bg-sheet px-3 text-base text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-pine";
