
import { requireOwner } from "../../../lib/auth";
import { LoadError } from "../../components/ui";
import AvailabilityClient from "./availability-client";

export const metadata = { title: "Availability & Schedule" };
export const instant = false;

export default async function AvailabilityPage() {
  const { supabase } = await requireOwner();

  const [
    dentistsResult,
    hoursResult,
    breaksResult,
    blockedResult,
  ] = await Promise.all([
    supabase
      .from("dentists")
      .select("id, full_name, title, is_active, sort_order")
      .order("sort_order", { ascending: true }),

    supabase
      .from("working_hours")
      .select("id, dentist_id, weekday, opens_at, closes_at")
      .order("weekday", { ascending: true }),

    supabase
      .from("schedule_breaks")
      .select("id, dentist_id, weekday, starts_at, ends_at, label")
      .order("weekday", { ascending: true }),

    supabase
      .from("blocked_dates")
      .select("id, dentist_id, starts_on, ends_on, reason")
      .order("starts_on", { ascending: true }),
  ]);

  if (
    dentistsResult.error ||
    hoursResult.error ||
    breaksResult.error ||
    blockedResult.error
  ) {
    console.error("Availability loading failed:", {
      dentists: dentistsResult.error?.message,
      hours: hoursResult.error?.message,
      breaks: breaksResult.error?.message,
      blocked: blockedResult.error?.message,
    });

    return <LoadError what="availability and schedule information" />;
  }

  return (
    <AvailabilityClient
      initialDentists={dentistsResult.data ?? []}
      initialHours={hoursResult.data ?? []}
      initialBreaks={breaksResult.data ?? []}
      initialBlockedDates={blockedResult.data ?? []}
    />
  );
}
