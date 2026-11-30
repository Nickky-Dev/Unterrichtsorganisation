import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { AntragStatus, StatusTone } from "@/lib/domain";
import { statusLabel, statusTone } from "@/lib/domain";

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

export function Button({
  tone = "primary",
  className,
  type = "button",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: ButtonTone }) {
  return <button type={type} className={buttonClass(tone, className)} {...props} />;
}

export const fieldClass =
  "w-full rounded-lg border border-line bg-sheet px-3 text-base text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-pine";

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-ink">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-sm text-copper">{error}</span> : null}
      {!error && hint ? <span className="mt-1 block text-sm text-muted">{hint}</span> : null}
    </label>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(fieldClass, "h-11", props.className)} />;
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cn(fieldClass, "min-h-32 py-2", props.className)} />;
}

export function SelectInput(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn(fieldClass, "h-11", props.className)} />;
}

const pill: Record<StatusTone, string> = {
  wait: "bg-copper-soft text-copper",
  ok: "bg-pine-soft text-pine",
  stop: "bg-copper-soft text-copper",
  draft: "bg-paper text-muted",
  mute: "bg-paper text-muted",
};

export function StatusPill({ status }: { status: AntragStatus }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold", pill[statusTone(status)])}>
      {statusLabel(status)}
    </span>
  );
}

export function KMark({ title = "Feld K gesetzt" }: { title?: string }) {
  return (
    <span
      title={title}
      className="inline-flex size-7 shrink-0 items-center justify-center rounded-sm border-2 border-copper font-display text-sm font-semibold text-copper"
    >
      K
    </span>
  );
}

export function PageHeader({
  title,
  lede,
  children,
}: {
  title: string;
  lede?: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl">{title}</h1>
        {lede ? <p className="mt-2 text-sm text-muted md:text-base">{lede}</p> : null}
      </div>
      {children}
    </div>
  );
}

export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-paper px-6 py-12 text-center">
      <p className="font-display text-xl text-ink">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">{text}</p>
    </div>
  );
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-2xl border border-line bg-sheet p-5 shadow-sm md:p-6", className)}>
      {children}
    </section>
  );
}

export function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/40" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[min(100%-2rem,40rem)] w-[min(100%-1.5rem,32rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-line bg-sheet p-6 text-ink shadow-lg focus:outline-none">
          <Dialog.Close
            className="absolute top-4 right-4 inline-flex size-10 items-center justify-center rounded-lg text-muted hover:bg-paper hover:text-ink focus-visible:outline-2 focus-visible:outline-pine"
            aria-label="Schließen"
          >
            <X className="size-4" />
          </Dialog.Close>
          <Dialog.Title className="pr-10 font-display text-2xl font-semibold">{title}</Dialog.Title>
          <Dialog.Description className={description ? "mt-2 text-sm text-muted" : "sr-only"}>
            {description ?? title}
          </Dialog.Description>
          <div className="mt-5">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  body,
  confirmLabel,
  tone = "primary",
  onConfirm,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  body: string;
  confirmLabel: string;
  tone?: ButtonTone;
  onConfirm: (bemerkung: string) => void;
  children?: ReactNode;
}) {
  const [bemerkung, setBemerkung] = useState("");
  useEffect(() => {
    if (open) setBemerkung("");
  }, [open]);
  return (
    <Modal open={open} onOpenChange={onOpenChange} title={title} description={body}>
      {children}
      <Field label="Bemerkung für das Protokoll" hint="Optional">
        <TextArea value={bemerkung} onChange={(event) => setBemerkung(event.target.value)} rows={3} />
      </Field>
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <Button tone="quiet" onClick={() => onOpenChange(false)}>
          Abbrechen
        </Button>
        <Button tone={tone} onClick={() => onConfirm(bemerkung)}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}

export function DoubleConfirm({
  open,
  onOpenChange,
  title,
  step1,
  step2,
  confirmLabel,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  step1: string;
  step2: string;
  confirmLabel: string;
  onConfirm: (bemerkung: string) => void;
}) {
  const [step, setStep] = useState<1 | 2>(1);
  const [bemerkung, setBemerkung] = useState("");
  useEffect(() => {
    if (open) {
      setStep(1);
      setBemerkung("");
    }
  }, [open]);
  return (
    <Modal open={open} onOpenChange={onOpenChange} title={title} description={step === 1 ? step1 : step2}>
      <p className="mb-4 text-xs font-semibold tracking-wide text-muted uppercase">
        Bestätigung {step} von 2
      </p>
      {step === 1 ? (
        <Field label="Bemerkung für das Protokoll" hint="Optional">
          <TextArea value={bemerkung} onChange={(event) => setBemerkung(event.target.value)} rows={3} />
        </Field>
      ) : (
        <p className="rounded-xl bg-pine-soft px-4 py-3 text-sm text-pine">
          Der Vorgang wird erst jetzt geschrieben und kann nicht stillschweigend überschrieben werden.
        </p>
      )}
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <Button
          tone="quiet"
          onClick={() => {
            if (step === 2) setStep(1);
            else onOpenChange(false);
          }}
        >
          {step === 2 ? "Zurück" : "Abbrechen"}
        </Button>
        {step === 1 ? (
          <Button onClick={() => setStep(2)}>Weiter</Button>
        ) : (
          <Button onClick={() => onConfirm(bemerkung)}>{confirmLabel}</Button>
        )}
      </div>
    </Modal>
  );
}
