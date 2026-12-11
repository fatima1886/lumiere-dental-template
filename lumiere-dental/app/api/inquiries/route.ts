import { NextResponse } from "next/server";
import { createAdminClient } from "../../lib/supabase/admin";
import { isRateLimited } from "../../lib/rateLimit";
import { normalizeInquiry, validateInquiry } from "../../lib/inquiry";

const MAX_BODY_BYTES = 10_000;

const IP_LIMIT = 8; // requests per IP...
const IP_WINDOW_MS = 10 * 60 * 1000; // ...per 10 minutes

const EMAIL_LIMIT = 3; // stored inquiries per email address...
const EMAIL_WINDOW_MS = 60 * 60 * 1000; // ...per hour

const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;

function reply(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export async function POST(request: Request) {
  try {
    // 1. Read the body safely: limit its size and make sure it is a JSON object.
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return reply({ ok: false, error: "too_large" }, 413);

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

    // 2. Honeypot: real visitors never see the hidden "fax" field, so bots that
    //    fill it in are ignored. We answer "ok" so the bot learns nothing.
    if (asString(data.fax).trim() !== "") {
      return reply({ ok: true });
    }

    // 3. Rate limit by IP address (best effort).
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (isRateLimited(`inquiry:${ip}`, IP_LIMIT, IP_WINDOW_MS)) {
      return reply({ ok: false, error: "rate_limited" }, 429);
    }

    // 4. Pick ONLY the fields we expect, clean them, then validate on the server.
    //    Anything else the browser sent (such as a "status") is ignored.
    const values = normalizeInquiry({
      name: asString(data.name),
      email: asString(data.email),
      phone: asString(data.phone),
      subject: asString(data.subject),
      message: asString(data.message),
    });

    const fieldErrors = validateInquiry(values);
    if (Object.keys(fieldErrors).length > 0) {
      return reply({ ok: false, error: "validation", fieldErrors }, 422);
    }

    // 5. Second spam layer, using the database (works across all server instances).
    const supabase = createAdminClient();
    const since = new Date(Date.now() - EMAIL_WINDOW_MS).toISOString();

    const recent = await supabase
      .from("inquiries")
      .select("subject, message, created_at")
      .eq("email", values.email)
      .gte("created_at", since);

    if (recent.error) {
      console.error("Inquiry lookup failed:", recent.error.message);
      return reply({ ok: false, error: "server" }, 500);
    }

    const rows = (recent.data ?? []) as { subject: string; message: string; created_at: string }[];

    if (rows.length >= EMAIL_LIMIT) {
      return reply({ ok: false, error: "rate_limited" }, 429);
    }

    // The exact same message was already stored a moment ago (a double submit).
    // It IS saved, so report success without creating a duplicate row.
    const duplicateSince = Date.now() - DUPLICATE_WINDOW_MS;
    const isDuplicate = rows.some(
      (row) =>
        row.subject === values.subject &&
        row.message === values.message &&
        new Date(row.created_at).getTime() >= duplicateSince,
    );
    if (isDuplicate) return reply({ ok: true });

    // 6. Insert. The status is set HERE, never taken from the browser.
    const { error } = await supabase.from("inquiries").insert({
      full_name: values.name,
      email: values.email,
      phone: values.phone === "" ? null : values.phone,
      subject: values.subject,
      message: values.message,
      status: "new",
    });

    if (error) {
      console.error("Inquiry insert failed:", error.message);
      return reply({ ok: false, error: "server" }, 500);
    }

    // 7. Success is reported ONLY after the database confirmed the insert.
    return reply({ ok: true }, 201);
  } catch (error) {
    console.error("Inquiry route error:", error instanceof Error ? error.message : error);
    return reply({ ok: false, error: "server" }, 500);
  }
}