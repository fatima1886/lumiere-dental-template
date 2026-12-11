import { NextResponse } from "next/server";
import { createClient } from "../../../lib/supabase/server";
import type { BookingTreatment } from "../../../lib/booking";

/**
 * Public list of bookable treatments.
 * Uses the normal (publishable-key) client, so the database's own security
 * rule applies: visitors can only ever see PUBLISHED treatments.
 */
export async function GET() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("treatments")
      .select("slug, name, short_description, duration_minutes")
      .eq("is_published", true)
      .order("sort_order", { ascending: true });

    if (error) {
      console.error("Treatments lookup failed:", error.message);
      return NextResponse.json({ error: "server" }, { status: 500 });
    }

    const rows = (data ?? []) as {
      slug: string;
      name: string;
      short_description: string;
      duration_minutes: number;
    }[];

    const treatments: BookingTreatment[] = rows.map((row) => ({
      slug: row.slug,
      name: row.name,
      description: row.short_description,
      durationMinutes: row.duration_minutes,
    }));

    return NextResponse.json({ treatments }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Treatments route error:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}