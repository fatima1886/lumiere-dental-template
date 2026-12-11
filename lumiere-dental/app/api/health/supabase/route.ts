import { NextResponse } from "next/server";
import { createClient } from "../../../lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();

    // 1. Public data: should return the 6 published treatments.
    const treatments = await supabase
      .from("treatments")
      .select("slug", { count: "exact" });

    // 2. Private data: a visitor must NOT be able to read patients.
    const patients = await supabase.from("patients").select("id").limit(1);
    const privateBlocked = Boolean(patients.error) || (patients.data ?? []).length === 0;

    return NextResponse.json({
      connected: !treatments.error,
      publishedTreatments: treatments.count ?? 0,
      treatmentsError: treatments.error?.message ?? null,
      privateTablesBlockedForVisitors: privateBlocked,
    });
  } catch (error) {
    return NextResponse.json(
      { connected: false, error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    );
  }
}