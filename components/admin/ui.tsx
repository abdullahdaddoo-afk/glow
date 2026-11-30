import type { ReactNode } from "react";
import { AlertTriangle, Loader2, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export const adminInput =
  "w-full rounded-xl border border-line bg-[#101012] px-3.5 py-2.5 text-[12px] text-fg outline-none transition placeholder:text-muted/40 focus:border-gold/60 focus:ring-1 focus:ring-gold/20";

export const adminLabel =
  "mb-1.5 block text-[9px] font-semibold uppercase tracking-[0.12em] text-muted";

export const adminCard = "rounded-2xl border border-line bg-card p-5";

export function AdminPageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-fg">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 max-w-2xl text-[12px] leading-6 text-muted">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function StatCard({
  label,
  value,
  note,
  icon,
  accent = false,
}: {
  label: string;
  value: string | number;
  note?: string;
  icon?: ReactNode;
  accent?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-4",
        accent ? "border-gold/25 bg-gold/[0.05]" : "border-line bg-card",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
          {label}
        </p>
        {icon ? <span className={accent ? "text-gold" : "text-muted"}>{icon}</span> : null}
      </div>
      <p className="mt-2 font-display text-2xl font-extrabold text-fg">{value}</p>
      {note ? <p className="mt-1 text-[10px] text-muted/70">{note}</p> : null}
    </div>
  );
}

export function Badge({
  children,
  tone = "muted",
}: {
  children: ReactNode;
  tone?: "gold" | "green" | "red" | "muted" | "blue";
}) {
  const tones = {
    gold: "border-gold/30 bg-gold/[0.08] text-gold",
    green: "border-ok/30 bg-ok/[0.07] text-ok",
    red: "border-warn/30 bg-warn/[0.07] text-warn",
    blue: "border-sky-400/30 bg-sky-400/[0.07] text-sky-300",
    muted: "border-line bg-elevated text-muted",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em]",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}

export function LoadingBlock({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-line bg-card">
      <Loader2 className="h-6 w-6 animate-spin text-gold" aria-hidden="true" />
      <p className="mt-3 text-[10px] uppercase tracking-[0.14em] text-muted">{label}</p>
    </div>
  );
}

export function ErrorBlock({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-2xl border border-warn/30 bg-warn/[0.05] p-6 text-center">
      <AlertTriangle className="mx-auto h-6 w-6 text-warn" aria-hidden="true" />
      <p className="mt-3 text-[12px] leading-6 text-warn">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-warn/30 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-warn hover:bg-warn/[0.08]"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Try again
        </button>
      ) : null}
    </div>
  );
}

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <div>
      <span className={adminLabel}>{label}</span>
      {children}
      {hint ? <p className="mt-1 text-[9px] leading-4 text-muted/60">{hint}</p> : null}
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-line bg-[#101012] p-3.5">
      <span>
        <span className="block text-[11px] font-semibold text-fg">{label}</span>
        {description ? (
          <span className="mt-0.5 block text-[9px] leading-4 text-muted">{description}</span>
        ) : null}
      </span>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 accent-[#F5D547]"
      />
    </label>
  );
}
