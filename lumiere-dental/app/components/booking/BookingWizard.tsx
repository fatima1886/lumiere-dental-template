"use client";

import { useEffect, useRef, useState } from "react";
import { clinic } from "@/config/clinic";
import { getTreatment, treatments } from "@/data/treatment";
import { fromDateKey, getSlots } from "@/data/availability";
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

type Errors = { name?: string; email?: string; phone?: string };

type Props = {
  initialTreatmentId?: string;
  onClose: () => void;
};

function formatLongDate(dateKey: string) {
  return fromDateKey(dateKey).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function validate(name: string, email: string, phone: string): Errors {
  const errors: Errors = {};
  if (name.trim().length < 2) errors.name = "Please enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = "Please enter a valid email address.";
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 11) errors.phone = "Please enter a valid US phone number.";
  return errors;
}

export function BookingWizard({ initialTreatmentId, onClose }: Props) {
  // Each answer the patient gives is stored in its own piece of state.
  const [step, setStep] = useState(1);
  const [treatmentId, setTreatmentId] = useState<string | null>(
    getTreatment(initialTreatmentId)?.id ?? null,
  );
  const [dateKey, setDateKey] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [confirmed, setConfirmed] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  const treatment = getTreatment(treatmentId);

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
  }, [step, confirmed]);

  // Escape closes the wizard. Tab is kept inside the dialog.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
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
    (step === 1 && treatmentId !== null) ||
    (step === 2 && dateKey !== null) ||
    (step === 3 && time !== null) ||
    step === 4;

  function goNext() {
    if (step === 4) {
      const found = validate(name, email, phone);
      setErrors(found);
      if (Object.keys(found).length > 0) return;
    }
    setStep((s) => Math.min(TOTAL_STEPS, s + 1));
  }

  function goBack() {
    setStep((s) => Math.max(1, s - 1));
  }

  function chooseDate(key: string) {
    setDateKey(key);
    setTime(null); // a new date means the old time no longer applies
  }

  // ---------- Success screen (demo only) ----------
  if (confirmed && treatment && dateKey && time) {
    return (
      <Shell dialogRef={dialogRef} onClose={onClose} labelledBy="wizard-title">
        <div className="animate-wizard-in px-6 py-10 text-center sm:px-10">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-600">
            <CheckIcon width={28} height={28} />
          </span>
          <h2 id="wizard-title" ref={headingRef} tabIndex={-1} className="mt-5 text-2xl font-semibold outline-none">
            Demo booking complete
          </h2>
          <p className="mt-3 text-muted">
            Thank you, {name.trim().split(" ")[0]}. This is a demonstration, so{" "}
            <strong className="font-semibold text-ink">no real appointment was created</strong> and no email
            was sent.
          </p>
          <p className="mt-4 rounded-xl bg-surface p-4 text-sm">
            {treatment.name} · {formatLongDate(dateKey)} · {time}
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

  const slots = dateKey ? getSlots(dateKey) : [];

  return (
    <Shell dialogRef={dialogRef} onClose={onClose} labelledBy="wizard-title">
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
            onClick={onClose}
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

      {/* Demo notice */}
      <p className="bg-brand-50 px-5 py-2 text-xs text-brand-700 sm:px-8">
        <strong>Demo mode:</strong> the dates and times below are sample data, not real availability.
      </p>

      {/* Step content */}
      <div key={step} className="animate-wizard-in min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-8">
        {step === 1 && (
          <fieldset>
            <legend className="sr-only">Treatment</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {treatments.map((t) => {
                const active = t.id === treatmentId;
                return (
                  <label
                    key={t.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors focus-within:ring-2 focus-within:ring-brand-500 ${
                      active ? "border-brand-600 bg-brand-50" : "border-line hover:border-brand-200"
                    }`}
                  >
                    <input
                      type="radio"
                      name="treatment"
                      value={t.id}
                      checked={active}
                      onChange={() => setTreatmentId(t.id)}
                      className="mt-1 h-4 w-4 accent-brand-600"
                    />
                    <span>
                      <span className="block font-semibold">{t.name}</span>
                      <span className="block text-sm text-muted">About {t.duration}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}

        {step === 2 && <DatePicker selected={dateKey} onSelect={chooseDate} />}

        {step === 3 && dateKey && (
          <div>
            <p className="mb-4 text-muted">{formatLongDate(dateKey)}</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {slots.map((slot) => {
                const active = slot.time === time;
                return (
                  <button
                    key={slot.time}
                    type="button"
                    disabled={!slot.available}
                    onClick={() => setTime(slot.time)}
                    aria-pressed={active}
                    aria-label={slot.available ? slot.time : `${slot.time}, unavailable`}
                    className={[
                      "rounded-lg border px-3 py-3 text-sm font-medium transition-colors",
                      active
                        ? "border-brand-600 bg-brand-600 text-white"
                        : slot.available
                          ? "border-line hover:border-brand-500 hover:bg-brand-50"
                          : "cursor-not-allowed border-transparent bg-surface text-muted/50 line-through",
                    ].join(" ")}
                  >
                    {slot.time}
                  </button>
                );
              })}
            </div>
            <p className="mt-4 text-xs text-muted">Crossed-out times are already taken (sample data).</p>
          </div>
        )}

        {step === 4 && (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              goNext();
            }}
            className="space-y-5"
          >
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
              In this demo, nothing you type is saved or sent anywhere.
            </p>
          </form>
        )}

        {step === 5 && treatment && dateKey && time && (
          <div>
            <dl className="divide-y divide-line rounded-xl border border-line">
              <SummaryRow label="Treatment" value={treatment.name} onChange={() => setStep(1)} />
              <SummaryRow label="Date" value={formatLongDate(dateKey)} onChange={() => setStep(2)} />
              <SummaryRow label="Time" value={time} onChange={() => setStep(3)} />
              <SummaryRow label="Name" value={name.trim()} onChange={() => setStep(4)} />
              <SummaryRow label="Email" value={email.trim()} onChange={() => setStep(4)} />
              <SummaryRow label="Phone" value={phone.trim()} onChange={() => setStep(4)} />
            </dl>
            <p className="mt-4 text-xs text-muted">
              Location: {clinic.name}. Confirming here only completes the demo.
            </p>
          </div>
        )}
      </div>

      {/* Footer buttons */}
      <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-4 sm:px-8">
        <button
          type="button"
          onClick={goBack}
          disabled={step === 1}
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
            onClick={() => setConfirmed(true)}
            className="rounded-full bg-brand-600 px-6 py-2.5 font-semibold text-white transition-colors hover:bg-brand-700"
          >
            Confirm Appointment
          </button>
        )}
      </div>
    </Shell>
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