
import { NextResponse } from "next/server";
import { createAdminClient } from "../../../lib/supabase/admin";

export async function GET() {
  try {
    const supabase = createAdminClient();

    const { data, error } = await supabase
      .from("dentists")
      .select("id, full_name, title, sort_order")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Dentists lookup failed:", error.message);
      return NextResponse.json({ error: "server" }, { status: 500 });
    }

    const dentists = (data ?? []).map((dentist) => ({
      id: dentist.id,
      fullName: dentist.full_name,
      title: dentist.title,
    }));

    return NextResponse.json(
      { dentists },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error(
      "Dentists route error:",
      error instanceof Error ? error.message : error
    );

    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
