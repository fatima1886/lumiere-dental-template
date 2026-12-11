import { NextResponse } from "next/server";
import { createAdminClient } from "../../lib/supabase/admin";
import { isRateLimited } from "../../lib/rateLimit";
import {
  SLUG_PATTERN,
  getClientIp,
  normalizePatient,
  validatePatient,
} from "../../lib/booking";

const MAX_BODY_BYTES = 10_000;
const IP_LIMIT = 6; // booking attempts per IP...
const IP_WINDOW_MS = 10 * 60 * 1000; // ...per 10 minutes

function reply(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

type BookingResult = {
  status?: string;
  treatment_name?: string;
  timezone?: string;
};

export async function POST(request: Request) {
  try {
    // 1. Read the body safely.
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return reply({ ok: false, error: "invalid" }, 413);

    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      return reply({ ok: false, error: "invalid" }, 400);
    }
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return reply({ ok: false, error: "invalid" }, 400);
    }
    const data = body as Record<string, unknown>;

    // 2. Honeypot: real people never see the hidden "fax" field.
    //    Bots that fill it in get a normal-looking answer and NOTHING is booked.
    if (asString(data.fax).trim() !== "") {
      return reply({ ok: true, booking: null });
    }

    // 3. Rate limit by IP address (best effort).
    if (isRateLimited(`booking:${getClientIp(request)}`, IP_LIMIT, IP_WINDOW_MS)) {
      return reply({ ok: false, error: "rate_limited" }, 429);
    }

    // 4. Pick only the fields we expect, clean them and validate on the server.
    const treatment = asString(data.treatment);
    const slotText = asString(data.slot);
    const slotTime = Date.parse(slotText);

    if (
      treatment.length > 80 ||
      !SLUG_PATTERN.test(treatment) ||
      slotText.length > 40 ||
      Number.isNaN(slotTime)
    ) {
      return reply({ ok: false, error: "invalid" }, 400);
    }
    const slot = new Date(slotTime).toISOString();

    const patient = normalizePatient({
      name: asString(data.name),
      email: asString(data.email),
      phone: asString(data.phone),
    });
    const fieldErrors = validatePatient(patient);
    if (Object.keys(fieldErrors).length > 0) {
      return reply({ ok: false, error: "validation", fieldErrors }, 422);
    }

    // 5. One atomic database call. It re-checks the treatment and the time,
    //    finds or creates the patient, and saves the appointment as "pending".
    //    The database's no-overlap rule is the final guard against double bookings.
    const supabase = createAdminClient();
    const { data: result, error } = await supabase.rpc("create_booking", {
      p_slug: treatment,
      p_slot: slot,
      p_name: patient.name,
      p_email: patient.email,
      p_phone: patient.phone,
    });

    if (error) {
      console.error("Booking failed:", error.message);
      return reply({ ok: false, error: "server" }, 500);
    }

    const outcome = (result ?? {}) as BookingResult;

    if (outcome.status === "ok") {
      // Confirmation is returned ONLY after the database saved the appointment.
      return reply(
        {
          ok: true,
          booking: {
            treatmentName: outcome.treatment_name ?? "",
            startsAt: slot,
            timezone: outcome.timezone ?? "",
          },
        },
        201,
      );
    }
    if (outcome.status === "slot_unavailable") {
      return reply({ ok: false, error: "slot_unavailable" }, 409);
    }
    if (outcome.status === "treatment_unavailable") {
      return reply({ ok: false, error: "treatment_unavailable" }, 409);
    }
    if (outcome.status === "too_many_bookings") {
      return reply({ ok: false, error: "too_many_bookings" }, 429);
    }

    console.error("Booking returned an unexpected result:", outcome.status);
    return reply({ ok: false, error: "server" }, 500);
  } catch (error) {
    console.error("Booking route error:", error instanceof Error ? error.message : error);
    return reply({ ok: false, error: "server" }, 500);
  }
}