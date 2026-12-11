import { NextResponse } from "next/server";
import { createAdminClient } from "../../../lib/supabase/admin";
import { isRateLimited } from "../../../lib/rateLimit";
import {
  SLUG_PATTERN,
  addDays,
  getClientIp,
  isValidMonthKey,
  lastDayOfMonth,
  todayInTimezone,
} from "../../../lib/booking";

function reply(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

/** GET /api/booking/dates?treatment=teeth-cleaning&month=2026-12 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const treatment = searchParams.get("treatment") ?? "";
    const month = searchParams.get("month") ?? "";

    if (treatment.length > 80 || !SLUG_PATTERN.test(treatment) || !isValidMonthKey(month)) {
      return reply({ error: "invalid" }, 400);
    }

    if (isRateLimited(`availability:${getClientIp(request)}`, 120, 5 * 60 * 1000)) {
      return reply({ error: "rate_limited" }, 429);
    }

    const supabase = createAdminClient();

    const settings = await supabase
      .from("clinic_settings")
      .select("timezone, booking_window_days")
      .limit(1)
      .maybeSingle();

    if (settings.error || !settings.data) {
      console.error("Clinic settings lookup failed:", settings.error?.message ?? "no settings row");
      return reply({ error: "server" }, 500);
    }

    const timezone = settings.data.timezone as string;
    const today = todayInTimezone(timezone);
    const windowEnd = addDays(today, settings.data.booking_window_days as number);

    const { data, error } = await supabase.rpc("get_available_dates", {
      p_slug: treatment,
      p_from: `${month}-01`,
      p_to: lastDayOfMonth(month),
    });

    if (error) {
      console.error("Available dates lookup failed:", error.message);
      return reply({ error: "server" }, 500);
    }

    const dates = ((data ?? []) as { day: string }[]).map((row) => row.day);
    return reply({ timezone, today, windowEnd, dates });
  } catch (error) {
    console.error("Dates route error:", error instanceof Error ? error.message : error);
    return reply({ error: "server" }, 500);
  }
}