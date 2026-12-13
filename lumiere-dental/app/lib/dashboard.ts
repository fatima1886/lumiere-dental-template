import "server-only";
import type { createClient } from "./supabase/server";
import { addDays, todayInTimezone } from "./booking";
import { isValidTimeZone, startOfClinicDay } from "./adminFormat";
import {
  APPOINTMENT_STATUSES,
  type AppointmentStatus,
  type InquiryStatus,
} from "./statuses";

/** The Supabase client that acts as the logged-in owner (Row Level Security applies). */
type Db = Awaited<ReturnType<typeof createClient>>;

const DEFAULT_TIMEZONE = "America/Chicago";
const LIST_SIZE = 5;

export type AppointmentSummary = {
  id: string;
  startsAt: string;
  status: AppointmentStatus;
  patient: string;
  treatment: string;
  dentist: string;
};

export type InquirySummary = {
  id: string;
  fullName: string;
  subject: string;
  status: InquiryStatus;
  createdAt: string;
};

/** A number or list is null when its query failed, so the page can say so honestly. */
export type Overview = {
  timezone: string;
  todayKey: string;
  totalAppointments: number | null;
  todayAppointments: number | null;
  pendingAppointments: number | null;
  confirmedAppointments: number | null;
  totalPatients: number | null;
  newInquiries: number | null;
  statusCounts: Record<AppointmentStatus, number | null>;
  showDentist: boolean;
  upcoming: AppointmentSummary[] | null;
  recentAppointments: AppointmentSummary[] | null;
  recentInquiries: InquirySummary[] | null;
  failedParts: string[];
};

type Embedded = { full_name?: string; name?: string };
type RawAppointment = {
  id: string;
  starts_at: string;
  status: AppointmentStatus;
  patient: Embedded | Embedded[] | null;
  treatment: Embedded | Embedded[] | null;
  dentist: Embedded | Embedded[] | null;
};
type RawInquiry = {
  id: string;
  full_name: string;
  subject: string;
  status: InquiryStatus;
  created_at: string;
};

/** Joined rows can arrive as one object or a one-item list. Handle both. */
function firstOf(value: Embedded | Embedded[] | null): Embedded | null {
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function toSummary(row: RawAppointment): AppointmentSummary {
  const patient = firstOf(row.patient);
  const treatment = firstOf(row.treatment);
  const dentist = firstOf(row.dentist);
  return {
    id: row.id,
    startsAt: row.starts_at,
    status: row.status,
    patient: patient?.full_name ?? "Unknown patient",
    treatment: treatment?.name ?? "Unknown treatment",
    dentist: dentist?.full_name ?? "",
  };
}

const APPOINTMENT_COLUMNS =
  "id, starts_at, status, patient:patients(full_name), treatment:treatments(name), dentist:dentists(full_name)";

/**
 * Everything the Overview page shows, fetched in two quick rounds.
 * All queries run as the OWNER, so Row Level Security applies to each one.
 */
export async function getOverview(db: Db): Promise<Overview> {
  const failedParts: string[] = [];
  const fail = (part: string, message: string) => {
    // The details go to the server log. The page only shows a friendly note.
    console.error(`[admin overview] ${part} failed:`, message || "(no details; check permissions)");
    if (!failedParts.includes(part)) failedParts.push(part);
  };

  async function countOf(
    part: string,
    query: PromiseLike<{ count: number | null; error: { message: string } | null }>,
  ): Promise<number | null> {
    const { count, error } = await query;
    if (error) {
      fail(part, error.message);
      return null;
    }
    return count ?? 0;
  }

  // Round 1: the clinic's timezone, so "today" means today AT THE CLINIC.
  const settings = await db.from("clinic_settings").select("timezone").limit(1).maybeSingle();
  if (settings.error) fail("clinic settings", settings.error.message);
  const savedZone = (settings.data?.timezone as string | undefined) ?? "";
  const timezone = isValidTimeZone(savedZone) ? savedZone : DEFAULT_TIMEZONE;

  const todayKey = todayInTimezone(timezone);
  const dayStart = startOfClinicDay(todayKey, timezone).toISOString();
  const dayEnd = startOfClinicDay(addDays(todayKey, 1), timezone).toISOString();
  const nowIso = new Date().toISOString();

  // Round 2: everything else at the same time.
  const [
    statusCountList,
    todayAppointments,
    totalPatients,
    newInquiries,
    activeDentists,
    upcomingResult,
    recentResult,
    inquiriesResult,
  ] = await Promise.all([
    Promise.all(
      APPOINTMENT_STATUSES.map((status) =>
        countOf(
          "appointment totals",
          db.from("appointments").select("id", { count: "exact", head: true }).eq("status", status),
        ),
      ),
    ),
    countOf(
      "today's appointments",
      db
        .from("appointments")
        .select("id", { count: "exact", head: true })
        .gte("starts_at", dayStart)
        .lt("starts_at", dayEnd)
        .not("status", "in", "(cancelled,no_show)"),
    ),
    countOf("patients", db.from("patients").select("id", { count: "exact", head: true })),
    countOf(
      "new inquiries",
      db.from("inquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
    ),
    countOf(
      "dentists",
      db.from("dentists").select("id", { count: "exact", head: true }).eq("is_active", true),
    ),
    db
      .from("appointments")
      .select(APPOINTMENT_COLUMNS)
      .gte("starts_at", nowIso)
      .in("status", ["pending", "confirmed"])
      .order("starts_at", { ascending: true })
      .limit(LIST_SIZE),
    db
      .from("appointments")
      .select(APPOINTMENT_COLUMNS)
      .order("created_at", { ascending: false })
      .limit(LIST_SIZE),
    db
      .from("inquiries")
      .select("id, full_name, subject, status, created_at")
      .order("created_at", { ascending: false })
      .limit(LIST_SIZE),
  ]);

  if (upcomingResult.error) fail("upcoming appointments", upcomingResult.error.message);
  if (recentResult.error) fail("recent appointments", recentResult.error.message);
  if (inquiriesResult.error) fail("recent inquiries", inquiriesResult.error.message);

  const statusCounts = Object.fromEntries(
    APPOINTMENT_STATUSES.map((status, index) => [status, statusCountList[index]]),
  ) as Record<AppointmentStatus, number | null>;

  const allKnown = APPOINTMENT_STATUSES.every((status) => statusCounts[status] !== null);
  const totalAppointments = allKnown
    ? APPOINTMENT_STATUSES.reduce((sum, status) => sum + (statusCounts[status] ?? 0), 0)
    : null;

  return {
    timezone,
    todayKey,
    totalAppointments,
    todayAppointments,
    pendingAppointments: statusCounts.pending,
    confirmedAppointments: statusCounts.confirmed,
    totalPatients,
    newInquiries,
    statusCounts,
    // The dentist column only matters once the clinic has more than one dentist.
    showDentist: (activeDentists ?? 0) > 1,
    upcoming: upcomingResult.error
      ? null
      : ((upcomingResult.data ?? []) as unknown as RawAppointment[]).map(toSummary),
    recentAppointments: recentResult.error
      ? null
      : ((recentResult.data ?? []) as unknown as RawAppointment[]).map(toSummary),
    recentInquiries: inquiriesResult.error
      ? null
      : ((inquiriesResult.data ?? []) as RawInquiry[]).map((row) => ({
          id: row.id,
          fullName: row.full_name,
          subject: row.subject,
          status: row.status,
          createdAt: row.created_at,
        })),
    failedParts,
  };
}