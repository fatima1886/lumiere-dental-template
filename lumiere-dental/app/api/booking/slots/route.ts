// import { NextResponse } from "next/server";
// import { createAdminClient } from "../../../lib/supabase/admin";
// import { isRateLimited } from "../../../lib/rateLimit";
// import { SLUG_PATTERN, getClientIp, isValidDateKey } from "../../../lib/booking";

// function reply(body: Record<string, unknown>, status = 200) {
//   return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
// }

// /** GET /api/booking/slots?treatment=teeth-cleaning&date=2026-12-14 */
// export async function GET(request: Request) {
//   try {
//     const { searchParams } = new URL(request.url);
//     const treatment = searchParams.get("treatment") ?? "";
//     const date = searchParams.get("date") ?? "";

//     if (treatment.length > 80 || !SLUG_PATTERN.test(treatment) || !isValidDateKey(date)) {
//       return reply({ error: "invalid" }, 400);
//     }

//     if (isRateLimited(`availability:${getClientIp(request)}`, 120, 5 * 60 * 1000)) {
//       return reply({ error: "rate_limited" }, 429);
//     }

//     const supabase = createAdminClient();

//     const settings = await supabase.from("clinic_settings").select("timezone").limit(1).maybeSingle();
//     if (settings.error || !settings.data) {
//       console.error("Clinic settings lookup failed:", settings.error?.message ?? "no settings row");
//       return reply({ error: "server" }, 500);
//     }

//     const { data, error } = await supabase.rpc("get_available_slots", {
//       p_slug: treatment,
//       p_date: date,
//     });

//     if (error) {
//       console.error("Available slots lookup failed:", error.message);
//       return reply({ error: "server" }, 500);
//     }

//     // Only start TIMES are returned, never any information about other patients.
//     const slots = ((data ?? []) as { slot: string }[]).map((row) => new Date(row.slot).toISOString());
//     return reply({ timezone: settings.data.timezone as string, slots });
//   } catch (error) {
//     console.error("Slots route error:", error instanceof Error ? error.message : error);
//     return reply({ error: "server" }, 500);
//   }
// }





import { NextResponse } from "next/server";
import { createAdminClient } from "../../../lib/supabase/admin";
import { isRateLimited } from "../../../lib/rateLimit";
import {
  SLUG_PATTERN,
  getClientIp,
  isValidDateKey,
} from "../../../lib/booking";

function reply(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** GET /api/booking/slots?treatment=teeth-cleaning&date=2026-12-14&dentist=UUID */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const treatment = searchParams.get("treatment") ?? "";
    const date = searchParams.get("date") ?? "";
    const dentist = searchParams.get("dentist");

    if (
      treatment.length > 80 ||
      !SLUG_PATTERN.test(treatment) ||
      !isValidDateKey(date)
    ) {
      return reply({ error: "invalid" }, 400);
    }

    if (dentist !== null && !UUID_PATTERN.test(dentist)) {
      return reply({ error: "invalid_dentist" }, 400);
    }

    if (
      isRateLimited(
        `availability:${getClientIp(request)}`,
        120,
        5 * 60 * 1000,
      )
    ) {
      return reply({ error: "rate_limited" }, 429);
    }

    const supabase = createAdminClient();

    const settings = await supabase
      .from("clinic_settings")
      .select("timezone")
      .limit(1)
      .maybeSingle();

    if (settings.error || !settings.data) {
      console.error(
        "Clinic settings lookup failed:",
        settings.error?.message ?? "no settings row",
      );
      return reply({ error: "server" }, 500);
    }

    const { data, error } = await supabase.rpc("get_available_slots", {
      p_slug: treatment,
      p_date: date,
      p_dentist: dentist,
    });

    if (error) {
      console.error("Available slots lookup failed:", error.message);
      return reply({ error: "server" }, 500);
    }

    // Only start times are returned, never information about other patients.
    const slots = ((data ?? []) as { slot: string }[]).map((row) =>
      new Date(row.slot).toISOString(),
    );

    return reply({
      timezone: settings.data.timezone as string,
      slots,
    });
  } catch (error) {
    console.error(
      "Slots route error:",
      error instanceof Error ? error.message : error,
    );
    return reply({ error: "server" }, 500);
  }
}
