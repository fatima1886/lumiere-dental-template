
import { requireOwner } from "../../../lib/auth";
import { LoadError } from "../../components/ui";
import SettingsClient from "./settings-client";
import { connection } from "next/server";

export const metadata = { title: "Clinic Settings" };
export const instant = false;

export default async function ClinicSettingsPage() {
  await connection();

  const { supabase } = await requireOwner();

  const { data, error } = await supabase
    .from("clinic_settings")
    .select(
      "clinic_name, timezone, slot_interval_minutes, booking_window_days, min_notice_hours"
    )
    .eq("id", true)
    .maybeSingle();

  if (error) {
    console.error("Settings load failed:", error);
    return <LoadError what="clinic settings" />;
  }

  const initialSettings = data ?? {
    clinic_name: "LUMIÈRE Dental",
    timezone: "America/Chicago",
    slot_interval_minutes: 30,
    booking_window_days: 60,
    min_notice_hours: 12,
  };

  return <SettingsClient initialSettings={initialSettings} />;
}
