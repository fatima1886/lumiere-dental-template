"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  MESSAGE_MAX_LENGTH,
  emptyInquiry,
  submitInquiry,
  validateInquiry,
  type InquiryErrors,
  type InquiryValues,
} from "../../lib/inquiry";
import { CheckIcon } from "../ui/Icons";

type Status = "idle" | "submitting" | "success" | "error";

// The order the fields appear in. Used to focus the first field with a problem.
const FIELD_ORDER: (keyof InquiryValues)[] = ["name", "email", "phone", "subject", "message"];

export function InquiryForm() {
  const [values, setValues] = useState<InquiryValues>(emptyInquiry);
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const bannerRef = useRef<HTMLDivElement>(null);

  // When a success or error message appears, move focus to it so screen readers announce it.
  useEffect(() => {
    if (status === "success" || status === "error") bannerRef.current?.focus();
  }, [status]);

  function update(field: keyof InquiryValues, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    // Remove a field's error as soon as the patient starts fixing it.
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (status === "success" || status === "error") setStatus("idle");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); // stop the browser from reloading the page
    if (status === "submitting") return; // ignore double clicks

    const found = validateInquiry(values);
    setErrors(found);

    const firstBad = FIELD_ORDER.find((field) => found[field]);
    if (firstBad) {
      document.getElementById(`inquiry-${firstBad}`)?.focus();
      return;
    }

    setStatus("submitting");
    try {
      await submitInquiry(values);
      setValues(emptyInquiry); // clear the form only on success
      setErrors({});
      setStatus("success");
    } catch {
      setStatus("error"); // keep what the patient typed so they can try again
    }
  }

  const submitting = status === "submitting";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5" aria-label="Inquiry form">
      {status === "success" && (
        <div
          ref={bannerRef}
          tabIndex={-1}
          role="status"
          className="flex gap-3 rounded-xl border border-brand-200 bg-brand-50 p-4 text-brand-700 outline-none"
        >
          <CheckIcon className="mt-0.5 shrink-0" />
          <p className="text-sm">
            <strong className="font-semibold">Thank you! Your demo inquiry was submitted.</strong> This
            is a demonstration, so nothing was sent or saved.
          </p>
        </div>
      )}

      {status === "error" && (
        <div
          ref={bannerRef}
          tabIndex={-1}
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 outline-none"
        >
          <strong className="font-semibold">Sorry, something went wrong.</strong> Your message was not
          sent. Please try again, or call us instead.
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id="inquiry-name"
          label="Full name"
          required
          value={values.name}
          onChange={(v) => update("name", v)}
          error={errors.name}
          autoComplete="name"
        />
        <TextField
          id="inquiry-email"
          label="Email address"
          type="email"
          required
          value={values.email}
          onChange={(v) => update("email", v)}
          error={errors.email}
          autoComplete="email"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id="inquiry-phone"
          label="Phone number (optional)"
          type="tel"
          value={values.phone}
          onChange={(v) => update("phone", v)}
          error={errors.phone}
          autoComplete="tel"
          hint="For example (555) 123-4567"
        />
        <TextField
          id="inquiry-subject"
          label="Subject"
          required
          value={values.subject}
          onChange={(v) => update("subject", v)}
          error={errors.subject}
        />
      </div>

      <TextField
        id="inquiry-message"
        label="Message"
        required
        multiline
        value={values.message}
        onChange={(v) => update("message", v)}
        error={errors.message}
        hint={`${values.message.length}/${MESSAGE_MAX_LENGTH} characters. Please do not include sensitive medical details.`}
      />

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-full bg-brand-600 px-7 py-3.5 font-semibold text-white transition-colors hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
      >
        {submitting ? "Sending..." : "Send Inquiry"}
      </button>

      <p className="text-xs text-muted">
        This form is for general questions and does not book an appointment. To reserve a time, use
        Book Appointment.
      </p>
    </form>
  );
}

/* ---------- One reusable field used for every input and the textarea ---------- */

type FieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  required?: boolean;
  multiline?: boolean;
  type?: string;
  autoComplete?: string;
};

function TextField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  required,
  multiline,
  type = "text",
  autoComplete,
}: FieldProps) {
  const messageId = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const classes = `w-full rounded-lg border bg-white px-4 py-3 outline-none transition-colors hover:border-brand-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 ${
    error ? "border-red-500" : "border-line"
  }`;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
        {required && (
          <span aria-hidden="true" className="text-red-600">
            {" "}
            *
          </span>
        )}
      </label>

      {multiline ? (
        <textarea
          id={id}
          rows={6}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={messageId}
          className={`${classes} resize-y`}
        />
      ) : (
        <input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          autoComplete={autoComplete}
          aria-invalid={error ? true : undefined}
          aria-describedby={messageId}
          className={classes}
        />
      )}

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