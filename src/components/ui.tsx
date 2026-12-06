"use client";

import { useId, useState, type ReactNode } from "react";
import { Eye, EyeOff, type LucideIcon } from "lucide-react";

export function DeprecatedTag({
  align = "start",
}: {
  align?: "start" | "end";
}) {
  const id = useId();
  return (
    <span className="group relative inline-flex shrink-0 align-middle">
      <span
        tabIndex={0}
        aria-describedby={id}
        className="inline-flex cursor-help items-center rounded-md border border-line-strong bg-surface-3/60 px-1.5 py-px text-[10px] font-medium tracking-wide text-ink-3 uppercase outline-none transition-colors group-hover:text-ink-2 focus-visible:ring-1 focus-visible:ring-ink-3"
      >
        Deprecated
      </span>
      <span
        id={id}
        role="tooltip"
        className={`pointer-events-none absolute top-full ${align === "end" ? "right-0" : "left-0"} z-20 mt-2 w-60 translate-y-1 rounded-xl border border-line-strong bg-surface-2/95 px-3 py-2 text-xs font-normal tracking-normal text-ink-2 normal-case opacity-0 shadow-2xl shadow-black/50 backdrop-blur transition-all group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100`}
      >
        Cette information est uniquement informative : la fonctionnalité
        correspondante n&apos;existe plus en jeu.
      </span>
    </span>
  );
}

const surface =
  "rounded-2xl border border-line bg-gradient-to-b from-surface-2/70 to-surface-1/70 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] backdrop-blur-sm relative hover:z-20 focus-within:z-20";

export function Card({
  title,
  subtitle,
  children,
  className = "",
  action,
  icon: Icon,
  deprecated = false,
}: {
  title?: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  className?: string;
  action?: ReactNode;
  icon?: LucideIcon;
  deprecated?: boolean;
}) {
  return (
    <section className={`${surface} p-5 ${className}`}>
      {(title || action) && (
        <header className="mb-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            {title && (
              <h3 className="flex items-center gap-2 text-sm font-semibold tracking-tight text-ink">
                {Icon && (
                  <Icon className="h-4 w-4 text-ink-3" strokeWidth={2} />
                )}
                {title}
                {deprecated && <DeprecatedTag />}
              </h3>
            )}
            {subtitle && <p className="mt-1 text-xs text-ink-3">{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function Stat({
  label,
  value,
  hint,
  icon: Icon,
  deprecated = false,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: LucideIcon;
  deprecated?: boolean;
}) {
  return (
    <div
      className={`${surface} group p-4 transition-colors hover:border-line-strong`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0 truncate text-xs font-medium text-ink-2">
          {label}
        </div>
        {deprecated ? (
          <DeprecatedTag align="end" />
        ) : (
          Icon && (
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-surface-3/70 text-ink-3 transition-colors group-hover:text-accent">
              <Icon className="h-3.5 w-3.5" strokeWidth={2.2} />
            </span>
          )
        )}
      </div>
      <div className="tabular mt-2 text-[1.65rem] leading-none font-semibold tracking-tight text-ink">
        {value}
      </div>
      {hint && <div className="mt-1.5 text-xs text-ink-3">{hint}</div>}
    </div>
  );
}

export function Pill({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "good" | "warn" | "bad" | "accent";
}) {
  const tones = {
    neutral: "bg-surface-3/60 text-ink-2 ring-line-strong",
    good: "bg-good/10 text-good ring-good/25",
    warn: "bg-warn/10 text-warn ring-warn/25",
    bad: "bg-bad/10 text-bad ring-bad/25",
    accent: "bg-accent/10 text-accent ring-accent/25",
  } as const;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function Sensitive({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState(false);
  return (
    <button
      type="button"
      onClick={() => setShown((s) => !s)}
      title={shown ? "Cliquer pour masquer" : "Cliquer pour afficher"}
      className="group inline-flex items-center gap-2 rounded-md text-left"
    >
      <span
        className={`font-mono transition-[filter] ${shown ? "" : "sensitive-blur"}`}
      >
        {children}
      </span>
      <span className="text-ink-3 transition-colors group-hover:text-ink">
        {shown ? (
          <EyeOff className="h-3.5 w-3.5" />
        ) : (
          <Eye className="h-3.5 w-3.5" />
        )}
      </span>
    </button>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-line py-6 text-center text-sm text-ink-3">
      {children}
    </p>
  );
}

export function KeyValue({ rows }: { rows: [ReactNode, ReactNode][] }) {
  return (
    <dl className="-mx-2 text-sm">
      {rows.map(([k, v], i) => (
        <div
          key={i}
          className="flex items-center justify-between gap-4 rounded-lg px-2 py-2 transition-colors hover:bg-white/[0.03]"
        >
          <dt className="text-ink-2">{k}</dt>
          <dd className="tabular text-right font-medium text-ink">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function SectionTitle({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description?: ReactNode;
  icon?: LucideIcon;
}) {
  return (
    <div className="mb-8 flex items-start gap-4">
      {Icon && (
        <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/20 bg-gradient-to-br from-accent/20 to-accent/5 text-accent shadow-lg shadow-accent/10">
          <Icon className="h-5 w-5" strokeWidth={2} />
        </span>
      )}
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-[1.7rem]">
          {title}
        </h2>
        {description && (
          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-ink-2">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="inline-flex rounded-lg border border-line bg-surface-1/80 p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
            value === o.value
              ? "bg-surface-3 text-ink shadow-sm"
              : "text-ink-3 hover:text-ink"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
