import "server-only";
import { Resend } from "resend";
import { clinic } from "@/config/clinic";
import type { createClient } from "../supabase/server";
import { isValidTimeZone } from "../adminFormat";
import { formatSlotTimeWithZone } from "../booking";
import { buildConfirmationEmail } from "./confirmationEmail";

/**
 * Sends the appointment confirmation email and keeps a record in the
 * appointment_emails table (see 0006_appointment_emails.sql).
 *
 * SERVER ONLY. The Resend key is read from the environment here and never
 * reaches the browser.
 *
 * Why this cannot send twice:
 *   1. "Claim" step: we must first create (or take over) the row for this
 *      appointment. The database allows ONE row per appointment, so two
 *      requests at the same moment cannot both win.
 *   2. Resend idempotency key: even if our request is repeated, Resend ignores
 *      the duplicate (it remembers keys for 24 hours).
 *
 * This function never throws and never changes the appointment's status.
 */

type Db = Awaited<ReturnType<typeof createClient>>;

export type EmailOutcome = "sent" | "failed" | "skipped";
export type EmailResult = {
  outcome: EmailOutcome;
  /** A short, plain-English explanation for the admin screen. */
  reason: string;
  /** Where the email went (only when it was sent). */
  to?: string;
};

const KIND = "confirmation";
const STALE_AFTER_MS = 5 * 60 * 1000; // a "sending" row older than this is treated as crashed
const DEFAULT_TIMEZONE = "America/Chicago";

/* ---------- Small helpers ---------- */

/** Keeps messages short and removes email addresses before they are stored or logged. */
function redact(text: string): string {
  return text
    .replace(/[^\s@<>"']+@[^\s@<>"']+/g, "[email]")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 200);
}

function one<T>(value: T | T[] | null | undefined): T | null {
  return Array.isArray(value) ? (value[0] ?? null) : (value ?? null);
}

/** `"LUMIÈRE Dental" <address>`: the sender shown to the patient. */
function formatFrom(name: string, address: string): string {
  return `"${name.replace(/["\\]/g, "")}" <${address}>`;
}

function explain(error: { name?: string; message?: string; statusCode?: number | null }): string {
  const text = `${error.name ?? ""} ${error.message ?? ""}`.toLowerCase();
  if (error.statusCode === 403 && (text.includes("testing") || text.includes("verify"))) {
    return "Resend only lets its test sender email your own Resend account address. Verify your domain in Resend to email patients.";
  }
  if (error.statusCode === 401 || text.includes("api key")) {
    return "The Resend API key is missing or not valid.";
  }
  if (error.statusCode === 429) {
    return "Resend is limiting requests right now. Please try again in a minute.";
  }
  return "The email service could not send the email.";
}

function formatDate(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(iso));
}

/* ---------- Step 1: claim the right to send ---------- */

type Claim = { id: string; attempt: number } | { outcome: "skipped" | "failed"; reason: string };

async function claim(db: Db, appointmentId: string): Promise<Claim> {
  // First time ever: create the row. The UNIQUE rule lets only one request do this.
  const created = await db
    .from("appointment_emails")
    .insert({ appointment_id: appointmentId, kind: KIND, status: "sending", attempts: 1 })
    .select("id")
    .maybeSingle();

  if (!created.error && created.data) return { id: created.data.id as string, attempt: 1 };

  if (created.error && created.error.code !== "23505") {
    console.error(
      "[email] could not record the email (is 0006_appointment_emails.sql installed?):",
      created.error.code,
      created.error.message,
    );
    return {
      outcome: "failed",
      reason: "The email could not be recorded. Ask your website developer to check the email log table.",
    };
  }

  // A row already exists. Read it, then take it over ONLY if it failed (or crashed).
  const { data: existing, error: readError } = await db
    .from("appointment_emails")
    .select("id, status, attempts, updated_at")
    .eq("appointment_id", appointmentId)
    .eq("kind", KIND)
    .maybeSingle();

  if (readError || !existing) {
    console.error("[email] could not read the email record:", readError?.message);
    return { outcome: "failed", reason: "The email record could not be read. Please try again." };
  }

  if (existing.status === "sent") {
    return { outcome: "skipped", reason: "A confirmation email was already sent for this appointment." };
  }

  const age = Date.now() - new Date(existing.updated_at as string).getTime();
  if (existing.status === "sending" && age < STALE_AFTER_MS) {
    return { outcome: "skipped", reason: "A confirmation email is already being sent." };
  }

  // Compare-and-swap: this only succeeds if nobody else changed the row meanwhile.
  const swapped = await db
    .from("appointment_emails")
    .update({ status: "sending", attempts: (existing.attempts as number) + 1, last_error: null })
    .eq("id", existing.id)
    .eq("status", existing.status)
    .eq("attempts", existing.attempts)
    .select("id, attempts")
    .maybeSingle();

  if (swapped.error) {
    console.error("[email] could not take over the email record:", swapped.error.message);
    return { outcome: "failed", reason: "The email could not be retried. Please try again." };
  }
  if (!swapped.data) {
    return { outcome: "skipped", reason: "Someone else is already retrying this email." };
  }
  return { id: swapped.data.id as string, attempt: swapped.data.attempts as number };
}

/* ---------- Step 3: write the result down ---------- */

async function finish(
  db: Db,
  rowId: string,
  result: { ok: true; messageId: string | null } | { ok: false; stored: string },
) {
  const update = result.ok
    ? {
        status: "sent",
        provider_message_id: result.messageId,
        sent_at: new Date().toISOString(),
        last_error: null,
      }
    : { status: "failed", last_error: result.stored.slice(0, 300) };

  const { error } = await db.from("appointment_emails").update(update).eq("id", rowId);
  if (error) console.error("[email] could not save the email result:", error.message);
}

/* ---------- The public function ---------- */

export async function sendConfirmationEmail(db: Db, appointmentId: string): Promise<EmailResult> {
  let rowId: string | null = null; // set once we own the email record

  try {
    const taken = await claim(db, appointmentId);
    if ("outcome" in taken) return taken;
    rowId = taken.id;

    const fail = async (stored: string, reason: string): Promise<EmailResult> => {
      await finish(db, taken.id, { ok: false, stored });
      return { outcome: "failed", reason };
    };

    // Is email set up?
    const apiKey = process.env.RESEND_API_KEY;
    const fromAddress = process.env.EMAIL_FROM_ADDRESS;
    if (!apiKey || !fromAddress) {
      console.error("[email] RESEND_API_KEY or EMAIL_FROM_ADDRESS is not set.");
      return fail(
        "Email is not set up (missing RESEND_API_KEY or EMAIL_FROM_ADDRESS).",
        "Email is not set up yet. Add the Resend settings, then use Resend email.",
      );
    }

    // Load everything the email needs.
    const [appointmentResult, settingsResult] = await Promise.all([
      db
        .from("appointments")
        .select(
          "id, starts_at, status, patients(full_name, email), treatments(name, duration_minutes), dentists(full_name, title)",
        )
        .eq("id", appointmentId)
        .maybeSingle(),
      db.from("clinic_settings").select("timezone").limit(1).maybeSingle(),
    ]);

    if (appointmentResult.error || !appointmentResult.data) {
      console.error("[email] appointment lookup failed:", appointmentResult.error?.message);
      return fail("Appointment details could not be loaded.", "The appointment details could not be loaded.");
    }

    const row = appointmentResult.data as unknown as {
      starts_at: string;
      status: string;
      patients: { full_name: string; email: string } | { full_name: string; email: string }[] | null;
      treatments: { name: string; duration_minutes: number } | { name: string; duration_minutes: number }[] | null;
      dentists: { full_name: string; title: string } | { full_name: string; title: string }[] | null;
    };

    if (row.status !== "confirmed") {
      return fail("The appointment is not confirmed.", "Only confirmed appointments get a confirmation email.");
    }

    const patient = one(row.patients);
    const treatment = one(row.treatments);
    const dentist = one(row.dentists);
    const recipient = patient?.email?.trim() ?? "";

    if (!patient || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
      return fail("The patient has no valid email address.", "The patient has no valid email address.");
    }

    const savedZone = (settingsResult.data?.timezone as string | undefined) ?? "";
    const timeZone = isValidTimeZone(savedZone) ? savedZone : DEFAULT_TIMEZONE;

    const email = buildConfirmationEmail({
      patientName: patient.full_name,
      treatmentName: treatment?.name ?? "Your appointment",
      dentistName: dentist?.full_name ?? null,
      dentistTitle: dentist?.title?.trim() || null,
      durationMinutes: treatment?.duration_minutes ?? null,
      dateText: formatDate(row.starts_at, timeZone),
      timeText: formatSlotTimeWithZone(row.starts_at, timeZone),
    });

    // Send. The key includes the attempt number: a retry is a NEW attempt, while
    // an accidental repeat of the same attempt is ignored by Resend.
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send(
      {
        from: formatFrom(clinic.outgoingEmail.fromName, fromAddress),
        to: [recipient],
        replyTo: process.env.EMAIL_REPLY_TO || clinic.email,
        subject: email.subject,
        html: email.html,
        text: email.text,
      },
      { idempotencyKey: `appointment-confirmation/${appointmentId}/${taken.attempt}` },
    );

    if (error) {
      // Log what went wrong, but not the patient's details or any secret.
      console.error("[email] Resend refused the confirmation email", {
        appointmentId,
        statusCode: error.statusCode,
        name: error.name,
        message: redact(error.message ?? ""),
      });
      return fail(
        `${error.statusCode ?? "?"} ${error.name}: ${redact(error.message ?? "")}`,
        explain(error),
      );
    }

    await finish(db, taken.id, { ok: true, messageId: data?.id ?? null });
    return { outcome: "sent", reason: "Confirmation email sent.", to: recipient };
  } catch (error) {
    // Network problems and anything unexpected end up here. The appointment is untouched.
    const message = redact(error instanceof Error ? error.message : String(error));
    console.error("[email] unexpected error while sending:", message);
    // Do not leave the record stuck on "sending": mark it failed so it can be retried.
    if (rowId) await finish(db, rowId, { ok: false, stored: `Unexpected error: ${message}` });
    return { outcome: "failed", reason: "The email could not be sent because of an unexpected problem." };
  }
}