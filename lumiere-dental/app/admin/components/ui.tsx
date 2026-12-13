import Link from "next/link";
import type { ComponentType } from "react";
import {
  APPOINTMENT_STATUS_LABELS,
  INQUIRY_STATUS_LABELS,
  type AppointmentStatus,
  type InquiryStatus,
} from "../../lib/statuses";

/* ---------- Page heading ---------- */

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold text-ink">{title}</h1>
        {description ? <p className="mt-1 text-sm text-muted">{description}</p> : null}
      </div>
      {actions}
    </div>
  );
}

/* ---------- White box with a title ---------- */

export function Card({
  title,
  action,
  children,
}: {
  title: string;
  action?: { href: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <section className="min-w-0 rounded-xl border border-line bg-white">
      <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <h2 className="text-base font-semibold text-ink">{title}</h2>
        {action ? (
          <Link href={action.href} className="text-sm font-medium text-brand-700 hover:underline">
            {action.label}
          </Link>
        ) : null}
      </header>
      {children}
    </section>
  );
}

/* ---------- Summary number ---------- */

const TONES = {
  brand: "bg-brand-50 text-brand-700",
  amber: "bg-amber-50 text-amber-700",
  emerald: "bg-emerald-50 text-emerald-700",
  sky: "bg-sky-50 text-sky-700",
  violet: "bg-violet-50 text-violet-700",
} as const;

export function StatCard({
  label,
  value,
  hint,
  href,
  icon: Icon,
  tone = "brand",
}: {
  label: string;
  value: number | null; // null = could not be loaded
  hint: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  tone?: keyof typeof TONES;
}) {
  return (
    <Link
      href={href}
      className="group rounded-xl border border-line bg-white p-5 transition-colors hover:border-brand-200"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-muted">{label}</p>
        <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${TONES[tone]}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-ink">
        {value === null ? (
          <>
            <span aria-hidden="true">—</span>
            <span className="sr-only">Not available</span>
          </>
        ) : (
          value.toLocaleString("en-US")
        )}
      </p>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </Link>
  );
}

/* ---------- Status badges (always show the word, never colour alone) ---------- */

const APPOINTMENT_STYLES: Record<AppointmentStatus, { badge: string; dot: string }> = {
  pending: { badge: "bg-amber-50 text-amber-800 ring-amber-200", dot: "bg-amber-500" },
  confirmed: { badge: "bg-brand-50 text-brand-700 ring-brand-200", dot: "bg-brand-500" },
  completed: { badge: "bg-emerald-50 text-emerald-800 ring-emerald-200", dot: "bg-emerald-500" },
  cancelled: { badge: "bg-slate-100 text-slate-700 ring-slate-200", dot: "bg-slate-400" },
  no_show: { badge: "bg-rose-50 text-rose-800 ring-rose-200", dot: "bg-rose-500" },
};

const INQUIRY_STYLES: Record<InquiryStatus, { badge: string; dot: string }> = {
  new: { badge: "bg-sky-50 text-sky-800 ring-sky-200", dot: "bg-sky-500" },
  contacted: { badge: "bg-violet-50 text-violet-800 ring-violet-200", dot: "bg-violet-500" },
  follow_up: { badge: "bg-amber-50 text-amber-800 ring-amber-200", dot: "bg-amber-500" },
  converted: { badge: "bg-emerald-50 text-emerald-800 ring-emerald-200", dot: "bg-emerald-500" },
  closed: { badge: "bg-slate-100 text-slate-700 ring-slate-200", dot: "bg-slate-400" },
};

function Badge({ label, badge, dot }: { label: string; badge: string; dot: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${badge}`}
    >
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}

export function AppointmentBadge({ status }: { status: AppointmentStatus }) {
  const style = APPOINTMENT_STYLES[status] ?? APPOINTMENT_STYLES.pending;
  return <Badge label={APPOINTMENT_STATUS_LABELS[status] ?? status} {...style} />;
}

export function InquiryBadge({ status }: { status: InquiryStatus }) {
  const style = INQUIRY_STYLES[status] ?? INQUIRY_STYLES.new;
  return <Badge label={INQUIRY_STATUS_LABELS[status] ?? status} {...style} />;
}

/** Bar colours for the appointment status summary. */
export const APPOINTMENT_BAR_COLORS: Record<AppointmentStatus, string> = {
  pending: "bg-amber-400",
  confirmed: "bg-brand-500",
  completed: "bg-emerald-500",
  cancelled: "bg-slate-400",
  no_show: "bg-rose-500",
};

/* ---------- Empty and error messages ---------- */

export function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: ComponentType<{ className?: string }>;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-muted">
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-3 text-sm font-semibold text-ink">{title}</p>
      <p className="mt-1 max-w-xs text-sm text-muted">{description}</p>
    </div>
  );
}

export function LoadError({ what }: { what: string }) {
  return (
    <p role="alert" className="px-5 py-8 text-center text-sm text-red-700">
      We could not load {what}. Please refresh the page.
    </p>
  );
}

/* ---------- Placeholder for modules built in later stages ---------- */

export function ComingSoon({
  title,
  stage,
  description,
  features,
}: {
  title: string;
  stage: string;
  description: string;
  features: string[];
}) {
  return (
    <>
      <PageHeader title={title} description={description} />
      <div className="max-w-2xl rounded-xl border border-line bg-white p-6 sm:p-8">
        <span className="inline-flex rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
          Coming in {stage}
        </span>
        <h2 className="mt-4 text-lg font-semibold text-ink">This section is not built yet</h2>
        <p className="mt-1 text-sm text-muted">
          Nothing is missing from your account. This module is planned for a later development
          stage.
        </p>
        <p className="mt-5 text-sm font-medium text-ink">Planned for this section:</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
          {features.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
      </div>
    </>
  );
}