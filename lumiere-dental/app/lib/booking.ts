import { clean } from "./inquiry";

/* ---------- Types shared by the booking routes and the wizard ---------- */

export type BookingTreatment = {
  slug: string; // the treatment's address name, e.g. "teeth-cleaning"
  name: string;
  description: string;
  durationMinutes: number;
};

export type PatientValues = { name: string; email: string; phone: string };
export type PatientErrors = Partial<Record<keyof PatientValues, string>>;

/* ---------- Patient details: one set of rules for browser AND server ---------- */

export function validatePatient(values: PatientValues): PatientErrors {
  const errors: PatientErrors = {};

  if (values.name.trim().length < 2) {
    errors.name = "Please enter your full name.";
  } else if (values.name.trim().length > 120) {
    errors.name = "Please keep your name under 120 characters.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()) || values.email.trim().length > 254) {
    errors.email = "Please enter a valid email address.";
  }

  const digits = values.phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 11 || values.phone.trim().length > 30) {
    errors.phone = "Please enter a valid US phone number.";
  }

  return errors;
}

/** Cleans what the visitor typed. The server always does this itself. */
export function normalizePatient(values: PatientValues): PatientValues {
  return {
    name: clean(values.name).replace(/\s+/g, " "),
    email: clean(values.email).toLowerCase(),
    phone: clean(values.phone),
  };
}

/* ---------- Input checks used by the server routes ---------- */

export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function isValidDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

export function isValidMonthKey(value: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

export function addDays(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

export function lastDayOfMonth(monthKey: string): string {
  const [y, m] = monthKey.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
}

/** Today's date (YYYY-MM-DD) in the clinic's timezone. */
export function todayInTimezone(timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function getClientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

/* ---------- Showing times in the CLINIC's timezone, whatever the visitor's ---------- */

export function formatDateLong(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

/** For example "10:30 AM" */
export function formatSlotTime(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit" }).format(
    new Date(iso),
  );
}

/** For example "10:30 AM CST" */
export function formatSlotTimeWithZone(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(new Date(iso));
}

/** For example "Monday, December 14, 2026 at 10:30 AM CST" */
export function formatSlotLong(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(new Date(iso));
}

/** For example "Central Standard Time" */
export function timeZoneName(iso: string, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "long" }).formatToParts(
    new Date(iso),
  );
  return parts.find((part) => part.type === "timeZoneName")?.value ?? timeZone;
}