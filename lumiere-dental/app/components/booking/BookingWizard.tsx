"use client";

import { useEffect, useRef, useState } from "react";
import { clinic } from "@/config/clinic";
import { useApi } from "../../lib/useApi";
import {
  formatDateLong,
  formatSlotLong,
  formatSlotTime,
  formatSlotTimeWithZone,
  timeZoneName,
  validatePatient,
  type BookingTreatment,
  type PatientErrors,
} from "../../lib/booking";
import { DatePicker } from "./DatePicker";
import { CheckIcon, CloseIcon } from "../ui/Icons";

const TOTAL_STEPS = 5;
const STEP_TITLES = [
  "Choose a treatment",
  "Pick a date",
  "Pick a time",
  "Your details",
  "Review and confirm",
];

type TreatmentsResponse = { treatments: BookingTreatment[] };
type SlotsResponse = { timezone: string; slots: string[] };
type Confirmation = { treatmentName: string; startsAt: string; timezone: string };

type BookingOutcome =
  | { ok: true; confirmation: Confirmation }
  | { ok: false; kind: "validation"; errors: PatientErrors }
  | {
      ok: false;
      kind:
        | "slot_unavailable"
        | "treatment_unavailable"
        | "too_many_bookings"
        | "rate_limited"
        | "server";
    };

type BookingApiBody = {
  ok?: boolean;
  error?: string;
  fieldErrors?: PatientErrors;
  booking?: { treatmentName?: string; startsAt?: string; timezone?: string } | null;
};

/** Sends the booking to our server and reports exactly what happened. */
async function bookAppointment(payload: {
  treatment: string;
  slot: string;
  name: string;
  email: string;
  phone: string;
  fax: string;
}): Promise<BookingOutcome> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch("/api/booking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    let body: BookingApiBody = {};
    try {
      body = (await response.json()) as BookingApiBody;
    } catch {
      // not JSON: treated as a server error below
    }

    if (response.ok && body.ok === true && body.booking) {
      return {
        ok: true,
        confirmation: {
          treatmentName: body.booking.treatmentName ?? "",
          startsAt: body.booking.startsAt ?? payload.slot,
          timezone: body.booking.timezone ?? "",
        },
      };
    }
    if (response.ok && body.ok === true) {
      // Honeypot answer: nothing was booked, and no real visitor ever gets here.
      return { ok: false, kind: "server" };
    }
    if (response.status === 422 && body.fieldErrors) {
      return { ok: false, kind: "validation", errors: body.fieldErrors };
    }
    if (body.error === "slot_unavailable") return { ok: false, kind: "slot_unavailable" };
    if (body.error === "treatment_unavailable") return { ok: false, kind: "treatment_unavailable" };
    if (body.error === "too_many_bookings") return { ok: false, kind: "too_many_bookings" };
    if (response.status === 429) return { ok: false, kind: "rate_limited" };
    return { ok: false, kind: "server" };
  } catch {
    return { ok: false, kind: "server" }; // network down or timed out
  } finally {
    clearTimeout(timer);
  }
}

type Props = {
  initialTreatmentId?: string; // a treatment slug, e.g. "teeth-cleaning"
  onClose: () => void;
};

export function BookingWizard({ initialTreatmentId, onClose }: Props) {
  // Each answer the patient gives is stored in its own piece of state.
  const [step, setStep] = useState(1);
  const [treatmentSlug, setTreatmentSlug] = useState<string | null>(initialTreatmentId ?? null);
  const [dateKey, setDateKey] = useState<string | null>(null);
  const [slot, setSlot] = useState<string | null>(null); // the chosen start time (ISO)
  const [timezone, setTimezone] = useState<string | null>(null); // the clinic's timezone
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<PatientErrors>({});
  const [trap, setTrap] = useState(""); // honeypot: real visitors never fill this
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [attempt, setAttempt] = useState(0);

  const dialogRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const sendingRef = useRef(false); // blocks double clicks instantly

  // The real list of published treatments, loaded from the database.
  const treatmentsApi = useApi<TreatmentsResponse>("/api/booking/treatments", attempt);
  const treatmentList = treatmentsApi.data?.treatments ?? [];
  const treatment = treatmentList.find((t) => t.slug === treatmentSlug) ?? null;
  // The patient clicked a treatment that is not (or no longer) published.
  const preselectedUnavailable =
    treatmentsApi.data !== null &&
    initialTreatmentId !== undefined &&
    treatment === null &&
    !treatmentList.some((t) => t.slug === initialTreatmentId);

  function handleClose() {
    if (!sendingRef.current) onClose(); // do not close while a booking is being saved
  }

  // Lock page scrolling while the wizard is open, and give focus back on close.
  useEffect(() => {
    previouslyFocused.current = document.activeElement as HTMLElement | null;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
      previouslyFocused.current?.focus();
    };
  }, []);

  // Move focus to the step title whenever the step changes (helps screen readers).
  useEffect(() => {
    headingRef.current?.focus();
  }, [step, confirmation]);

  // Escape closes the wizard. Tab is kept inside the dialog.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (!sendingRef.current) onClose();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const canContinue =
    (step === 1 && treatment !== null) ||
    (step === 2 && dateKey !== null) ||
    (step === 3 && slot !== null) ||
    step === 4;

  function goNext() {
    setNotice(null);
    if (step === 4) {
      const found = validatePatient({ name, email, phone });
      setErrors(found);
      if (Object.keys(found).length > 0) return;
    }
    setStep((s) => Math.min(TOTAL_STEPS, s + 1));
  }

  function goBack() {
    setNotice(null);
    setSubmitError(null);
    setStep((s) => Math.max(1, s - 1));
  }

  function jumpTo(target: number) {
    setNotice(null);
    setSubmitError(null);
    setStep(target);
  }

  function chooseTreatment(slug: string) {
    setNotice(null);
    if (slug === treatmentSlug) return;
    setTreatmentSlug(slug);
    // A different treatment has a different length, so the old date and time no longer apply.
    setDateKey(null);
    setSlot(null);
    setTimezone(null);
  }

  function chooseDate(key: string) {
    setNotice(null);
    setDateKey(key);
    setSlot(null); // a new date means the old time no longer applies
  }

  function chooseSlot(iso: string, zone: string) {
    setNotice(null);
    setSlot(iso);
    setTimezone(zone);
  }

  async function confirmBooking() {
    if (sendingRef.current || !treatment || !slot) return;

    sendingRef.current = true;
    setSubmitting(true);
    setSubmitError(null);

    try {
      const result = await bookAppointment({
        treatment: treatment.slug,
        slot,
        name,
        email,
        phone,
        fax: trap,
      });

      if (result.ok) {
        setConfirmation(result.confirmation); // shown only after the database saved it
      } else if (result.kind === "validation") {
        setErrors(result.errors);
        setStep(4);
      } else if (result.kind === "slot_unavailable") {
        setSlot(null);
        setNotice("Sorry, that time is no longer available. Please choose another time.");
        setStep(3);
      } else if (result.kind === "treatment_unavailable") {
        setTreatmentSlug(null);
        setDateKey(null);
        setSlot(null);
        setNotice("Sorry, that treatment can't be booked online right now. Please choose another.");
        setStep(1);
      } else if (result.kind === "too_many_bookings") {
        setSubmitError(
          "This email address already has several upcoming appointments. Please call us to book more.",
        );
      } else if (result.kind === "rate_limited") {
        setSubmitError("Too many attempts. Please wait a little while and try again, or call us.");
      } else {
        setSubmitError("Sorry, something went wrong and your appointment was not booked. Please try again.");
      }
    } finally {
      sendingRef.current = false;
      setSubmitting(false);
    }
  }

  // ---------- Confirmation screen (shown only after the database saved the booking) ----------
  if (confirmation) {
    return (
      <Shell dialogRef={dialogRef} onClose={handleClose} labelledBy="wizard-title">
        <div className="animate-wizard-in px-6 py-10 text-center sm:px-10">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-600">
            <CheckIcon width={28} height={28} />
          </span>
          <h2 id="wizard-title" ref={headingRef} tabIndex={-1} className="mt-5 text-2xl font-semibold outline-none">
            Appointment requested
          </h2>
          <p className="mt-3 text-muted">
            Thank you, {name.trim().split(" ")[0]}. Your request has been received and is waiting for
            the clinic to confirm it. Please keep these details. We are not sending confirmation emails
            yet.
          </p>
          <p className="mt-4 rounded-xl bg-surface p-4 text-sm">
            <strong className="block font-semibold">{confirmation.treatmentName}</strong>
            {formatSlotLong(confirmation.startsAt, confirmation.timezone)}
            <span className="mt-1 block text-muted">{clinic.name}</span>
          </p>
          <button
            type="button"
            onClick={onClose}
            className="mt-8 rounded-full bg-brand-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-brand-700"
          >
            Close
          </button>
        </div>
      </Shell>
    );
  }

  return (
    <Shell dialogRef={dialogRef} onClose={handleClose} labelledBy="wizard-title">
      {/* Header and progress */}
      <div className="border-b border-line px-5 pb-4 pt-5 sm:px-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-brand-700">
              Step {step} of {TOTAL_STEPS}
            </p>
            <h2
              id="wizard-title"
              ref={headingRef}
              tabIndex={-1}
              className="mt-1 text-xl font-semibold outline-none sm:text-2xl"
            >
              {STEP_TITLES[step - 1]}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close booking"
            className="rounded-full p-2 text-muted transition-colors hover:bg-surface hover:text-ink"
          >
            <CloseIcon />
          </button>
        </div>
        <div
          className="mt-4 h-1.5 overflow-hidden rounded-full bg-line"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={TOTAL_STEPS}
          aria-valuenow={step}
          aria-label="Booking progress"
        >
          <div
            className="h-full rounded-full bg-brand-600 transition-all duration-300"
            style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
          />
        </div>
      </div>

      {/* Step content */}
      <div key={step} className="animate-wizard-in min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-8">
        {notice && (
          <p role="alert" className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            {notice}
          </p>
        )}

        {step === 1 && (
          <div>
            {treatmentsApi.loading && <p className="text-muted">Loading treatments...</p>}

            {treatmentsApi.error && (
              <p className="text-sm text-red-600">
                We could not load the treatments.{" "}
                <button
                  type="button"
                  onClick={() => setAttempt((n) => n + 1)}
                  className="font-semibold underline"
                >
                  Try again
                </button>
              </p>
            )}

            {preselectedUnavailable && (
              <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                That treatment can&apos;t be booked online right now. Please choose another one or call us.
              </p>
            )}

            {treatmentsApi.data && treatmentList.length === 0 && (
              <p className="text-muted">No treatments are available for online booking right now.</p>
            )}

            {treatmentList.length > 0 && (
              <fieldset>
                <legend className="sr-only">Treatment</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {treatmentList.map((t) => {
                    const active = t.slug === treatmentSlug;
                    return (
                      <label
                        key={t.slug}
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors focus-within:ring-2 focus-within:ring-brand-500 ${
                          active ? "border-brand-600 bg-brand-50" : "border-line hover:border-brand-200"
                        }`}
                      >
                        <input
                          type="radio"
                          name="treatment"
                          value={t.slug}
                          checked={active}
                          onChange={() => chooseTreatment(t.slug)}
                          className="mt-1 h-4 w-4 accent-brand-600"
                        />
                        <span>
                          <span className="block font-semibold">{t.name}</span>
                          <span className="block text-sm text-muted">About {t.durationMinutes} min</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            )}
          </div>
        )}

        {step === 2 && treatment && (
          <DatePicker treatmentSlug={treatment.slug} selected={dateKey} onSelect={chooseDate} />
        )}

        {step === 3 && treatment && dateKey && (
          <TimeStep
            treatmentSlug={treatment.slug}
            dateKey={dateKey}
            selectedSlot={slot}
            onSelect={chooseSlot}
            onChangeDate={() => jumpTo(2)}
          />
        )}

        {step === 4 && (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              goNext();
            }}
            className="relative space-y-5"
          >
            {/* Honeypot: hidden from people and screen readers, but bots fill it in. */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label htmlFor="patient-fax">Fax (leave this field empty)</label>
              <input
                id="patient-fax"
                name="fax"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={trap}
                onChange={(e) => setTrap(e.target.value)}
              />
            </div>

            <Field
              id="patient-name"
              label="Full name"
              value={name}
              onChange={setName}
              error={errors.name}
              autoComplete="name"
            />
            <Field
              id="patient-email"
              label="Email address"
              type="email"
              value={email}
              onChange={setEmail}
              error={errors.email}
              autoComplete="email"
            />
            <Field
              id="patient-phone"
              label="Phone number"
              type="tel"
              value={phone}
              onChange={setPhone}
              error={errors.phone}
              autoComplete="tel"
              hint="For example (555) 123-4567"
            />
            <p className="text-xs text-muted">
              We only use these details to manage your appointment. Please do not include medical
              information here.
            </p>
          </form>
        )}

        {step === 5 && treatment && dateKey && slot && timezone && (
          <div>
            {submitError && (
              <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {submitError}
              </p>
            )}
            <dl className="divide-y divide-line rounded-xl border border-line">
              <SummaryRow label="Treatment" value={treatment.name} onChange={() => jumpTo(1)} />
              <SummaryRow label="Date" value={formatDateLong(dateKey)} onChange={() => jumpTo(2)} />
              <SummaryRow label="Time" value={formatSlotTimeWithZone(slot, timezone)} onChange={() => jumpTo(3)} />
              <SummaryRow label="Name" value={name.trim()} onChange={() => jumpTo(4)} />
              <SummaryRow label="Email" value={email.trim()} onChange={() => jumpTo(4)} />
              <SummaryRow label="Phone" value={phone.trim()} onChange={() => jumpTo(4)} />
            </dl>
            <p className="mt-4 text-xs text-muted">
              Location: {clinic.name}. Your appointment will be requested now and the clinic will confirm it.
            </p>
          </div>
        )}
      </div>

      {/* Footer buttons */}
      <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-4 sm:px-8">
        <button
          type="button"
          onClick={goBack}
          disabled={step === 1 || submitting}
          className="rounded-full px-5 py-2.5 font-medium text-ink transition-colors hover:bg-surface disabled:invisible"
        >
          Back
        </button>
        {step < TOTAL_STEPS ? (
          <button
            type="button"
            onClick={goNext}
            disabled={!canContinue}
            className="rounded-full bg-brand-600 px-6 py-2.5 font-semibold text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
          >
            Continue
          </button>
        ) : (
          <button
            type="button"
            onClick={confirmBooking}
            disabled={submitting}
            className="rounded-full bg-brand-600 px-6 py-2.5 font-semibold text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting ? "Booking..." : "Confirm Appointment"}
          </button>
        )}
      </div>
    </Shell>
  );
}

/* ---------- Step 3: real available times for the chosen date ---------- */

function TimeStep({
  treatmentSlug,
  dateKey,
  selectedSlot,
  onSelect,
  onChangeDate,
}: {
  treatmentSlug: string;
  dateKey: string;
  selectedSlot: string | null;
  onSelect: (slot: string, timezone: string) => void;
  onChangeDate: () => void;
}) {
  const [attempt, setAttempt] = useState(0);
  const { data, error, loading } = useApi<SlotsResponse>(
    `/api/booking/slots?treatment=${encodeURIComponent(treatmentSlug)}&date=${dateKey}`,
    attempt,
  );

  return (
    <div>
      <p className="mb-4 text-muted">{formatDateLong(dateKey)}</p>

      {loading && <p className="text-muted">Loading available times...</p>}

      {error && (
        <p className="text-sm text-red-600">
          We could not load the available times.{" "}
          <button type="button" onClick={() => setAttempt((n) => n + 1)} className="font-semibold underline">
            Try again
          </button>
        </p>
      )}

      {data && data.slots.length === 0 && (
        <p className="text-muted">
          No times are left on this day.{" "}
          <button type="button" onClick={onChangeDate} className="font-semibold text-brand-700 underline">
            Choose another date
          </button>
        </p>
      )}

      {data && data.slots.length > 0 && (
        <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {data.slots.map((iso) => {
              const active = iso === selectedSlot;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => onSelect(iso, data.timezone)}
                  aria-pressed={active}
                  className={[
                    "rounded-lg border px-3 py-3 text-sm font-medium transition-colors",
                    active
                      ? "border-brand-600 bg-brand-600 text-white"
                      : "border-line hover:border-brand-500 hover:bg-brand-50",
                  ].join(" ")}
                >
                  {formatSlotTime(iso, data.timezone)}
                </button>
              );
            })}
          </div>
          <p className="mt-4 text-xs text-muted">
            Times are shown in {timeZoneName(data.slots[0], data.timezone)} (the clinic&apos;s time).
          </p>
        </>
      )}
    </div>
  );
}

/* ---------- Small helper components used only by the wizard ---------- */

function Shell({
  children,
  dialogRef,
  onClose,
  labelledBy,
}: {
  children: React.ReactNode;
  dialogRef: React.RefObject<HTMLDivElement | null>;
  onClose: () => void;
  labelledBy: string;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      {/* Clicking the dark backdrop closes the wizard */}
      <div className="absolute inset-0 bg-ink/50" onClick={onClose} aria-hidden="true" />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className="relative flex max-h-[100dvh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-xl sm:max-h-[90dvh] sm:max-w-xl sm:rounded-2xl"
      >
        {children}
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  error,
  type = "text",
  autoComplete,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
  autoComplete?: string;
  hint?: string;
}) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`w-full rounded-lg border px-4 py-3 outline-none transition-colors focus:ring-2 focus:ring-brand-500 ${
          error ? "border-red-500" : "border-line"
        }`}
      />
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function SummaryRow({ label, value, onChange }: { label: string; value: string; onChange: () => void }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <div className="min-w-0">
        <dt className="text-xs uppercase tracking-wide text-muted">{label}</dt>
        <dd className="break-words font-medium">{value}</dd>
      </div>
      <button
        type="button"
        onClick={onChange}
        aria-label={`Change ${label.toLowerCase()}`}
        className="shrink-0 text-sm font-medium text-brand-700 hover:underline"
      >
        Change
      </button>
    </div>
  );
}