
"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "../../../lib/auth";

export type ClinicSettingsInput = {
  clinic_name: string;
  timezone: string;
  slot_interval_minutes: number;
  booking_window_days: number;
  min_notice_hours: number;
};

export async function updateClinicSettings(input: ClinicSettingsInput) {
  const { supabase } = await requireOwner();

  const clinic_name = input.clinic_name.trim();
  const timezone = input.timezone.trim();

  if (clinic_name.length < 2 || clinic_name.length > 120) {
    return { success: false, error: "Clinic name must be between 2 and 120 characters." };
  }

  if (!timezone) {
    return { success: false, error: "Please select a timezone." };
  }

  if (
    !Number.isInteger(input.slot_interval_minutes) ||
    input.slot_interval_minutes < 5 ||
    input.slot_interval_minutes > 240
  ) {
    return { success: false, error: "Slot interval must be between 5 and 240 minutes." };
  }

  if (
    !Number.isInteger(input.booking_window_days) ||
    input.booking_window_days < 1 ||
    input.booking_window_days > 365
  ) {
    return { success: false, error: "Booking window must be between 1 and 365 days." };
  }

  if (
    !Number.isInteger(input.min_notice_hours) ||
    input.min_notice_hours < 0
  ) {
    return { success: false, error: "Minimum notice cannot be negative." };
  }

  const { error } = await supabase
    .from("clinic_settings")
    .upsert(
      {
        id: true,
        clinic_name,
        timezone,
        slot_interval_minutes: input.slot_interval_minutes,
        booking_window_days: input.booking_window_days,
        min_notice_hours: input.min_notice_hours,
      },
      { onConflict: "id" }
    );

  if (error) {
    console.error("Clinic settings update failed:", error);
    return { success: false, error: "Could not save clinic settings." };
  }

  revalidatePath("/admin/settings");
  revalidatePath("/");
  
  return { success: true };
}
