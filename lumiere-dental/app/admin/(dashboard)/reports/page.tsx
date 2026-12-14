
// // import { connection } from "next/server";
// import { requireOwner } from "../../../lib/auth";
// export const instant = false;
// import {
//   addDays,
//   isValidDateKey,
//   todayInTimezone,
// } from "../../../lib/booking";
// import {
//   isValidTimeZone,
//   startOfClinicDay,
// } from "../../../lib/adminFormat";
// import {
//   APPOINTMENT_STATUSES,
//   APPOINTMENT_STATUS_LABELS,
//   INQUIRY_STATUSES,
//   INQUIRY_STATUS_LABELS,
// } from "../../../lib/statuses";
// import ReportsClient from "./reports-client";

// export const metadata = { title: "Reports | Clinic Admin" };

// type SearchParams = Promise<{
//   range?: string;
//   start?: string;
//   end?: string;
// }>;

// const DEFAULT_TIMEZONE = "America/Chicago";

// function validRange(start: string, end: string) {
//   if (!isValidDateKey(start) || !isValidDateKey(end) || start > end) {
//     return false;
//   }

//   const days =
//     (Date.parse(`${end}T00:00:00Z`) -
//       Date.parse(`${start}T00:00:00Z`)) /
//     86400000;

//   return days <= 365;
// }

// function getCount(result: {
//   count: number | null;
//   error: { message: string } | null;
// }, label: string): number | null {
//   if (result.error) {
//     console.error(`[admin reports] ${label}:`, result.error.message);
//     return null;
//   }

//   return result.count ?? 0;
// }

// export default async function ReportsPage({
//   searchParams,
// }: {
//   searchParams: SearchParams;
// }) {
//   // await connection();

//   const { supabase } = await requireOwner();
//   const params = await searchParams;

//   // Read the clinic's timezone.
//   const settingsResult = await supabase
//     .from("clinic_settings")
//     .select("timezone")
//     .eq("id", true)
//     .maybeSingle();

//   if (settingsResult.error) {
//     console.error(
//       "[admin reports] Clinic settings:",
//       settingsResult.error.message
//     );
//   }

//   const savedTimezone = settingsResult.data?.timezone ?? "";
//   const timezone = isValidTimeZone(savedTimezone)
//     ? savedTimezone
//     : DEFAULT_TIMEZONE;

//   const today = todayInTimezone(timezone);

//   // Select the report period.
//   let startDate: string;
//   let endDate: string;

//   if (
//     params.range === "custom" &&
//     params.start &&
//     params.end &&
//     validRange(params.start, params.end)
//   ) {
//     startDate = params.start;
//     endDate = params.end;
//   } else {
//     const days =
//       params.range === "7d" ? 7 :
//       params.range === "90d" ? 90 :
//       30;

//     endDate = today;
//     startDate = addDays(today, -(days - 1));
//   }

//   const startIso = startOfClinicDay(startDate, timezone).toISOString();
//   const endIso = startOfClinicDay(
//     addDays(endDate, 1),
//     timezone
//   ).toISOString();

//   // Count appointments by status for the selected period.
//   const statusResults = await Promise.all(
//     APPOINTMENT_STATUSES.map((status) =>
//       supabase
//         .from("appointments")
//         .select("id", { count: "exact", head: true })
//         .eq("status", status)
//         .gte("starts_at", startIso)
//         .lt("starts_at", endIso)
//     )
//   );

//   const appointmentStatuses = APPOINTMENT_STATUSES.map(
//     (status, index) => ({
//       status,
//       label: APPOINTMENT_STATUS_LABELS[status],
//       count: getCount(
//         statusResults[index],
//         `Appointment status ${status}`
//       ),
//     })
//   );

//   const appointmentTotal = appointmentStatuses.every(
//     (item) => item.count !== null
//   )
//     ? appointmentStatuses.reduce(
//         (sum, item) => sum + (item.count ?? 0),
//         0
//       )
//     : null;

//   // Patient and inquiry counts.
//   const [
//     patientsResult,
//     inquiryTotalResult,
//     inquiryStatusResults,
//   ] = await Promise.all([
//     supabase
//       .from("patients")
//       .select("id", { count: "exact", head: true })
//       .gte("created_at", startIso)
//       .lt("created_at", endIso),

//     supabase
//       .from("inquiries")
//       .select("id", { count: "exact", head: true })
//       .gte("created_at", startIso)
//       .lt("created_at", endIso),

//     Promise.all(
//       INQUIRY_STATUSES.map((status) =>
//         supabase
//           .from("inquiries")
//           .select("id", { count: "exact", head: true })
//           .eq("status", status)
//           .gte("created_at", startIso)
//           .lt("created_at", endIso)
//       )
//     ),
//   ]);

//   const patientCount = getCount(
//     patientsResult,
//     "New patients"
//   );

//   const inquiryTotal = getCount(
//     inquiryTotalResult,
//     "Total inquiries"
//   );

//   const inquiryStatuses = INQUIRY_STATUSES.map(
//     (status, index) => ({
//       status,
//       label: INQUIRY_STATUS_LABELS[status],
//       count: getCount(
//         inquiryStatusResults[index],
//         `Inquiry status ${status}`
//       ),
//     })
//   );

//   // Find the most-booked treatments.
//   const treatmentsResult = await supabase
//     .from("treatments")
//     .select("id, name")
//     .order("sort_order", { ascending: true })
//     .limit(20);

//   let popularTreatments: {
//     name: string;
//     count: number | null;
//   }[] = [];

//   if (treatmentsResult.error) {
//     console.error(
//       "[admin reports] Treatments:",
//       treatmentsResult.error.message
//     );
//   } else {
//     const treatmentRows = treatmentsResult.data ?? [];

//     const treatmentCounts = await Promise.all(
//       treatmentRows.map((treatment) =>
//         supabase
//           .from("appointments")
//           .select("id", { count: "exact", head: true })
//           .eq("treatment_id", treatment.id)
//           .gte("starts_at", startIso)
//           .lt("starts_at", endIso)
//       )
//     );

//     popularTreatments = treatmentRows
//       .map((treatment, index) => ({
//         name: treatment.name,
//         count: getCount(
//           treatmentCounts[index],
//           `Treatment ${treatment.name}`
//         ),
//       }))
//       .sort((a, b) => (b.count ?? -1) - (a.count ?? -1));
//   }

//   // Appointment trend for the 14 days ending on the selected end date.
//   const trendDates = Array.from({ length: 14 }, (_, index) =>
//     addDays(endDate, index - 13)
//   );

//   const trendResults = await Promise.all(
//     trendDates.map((date) => {
//       const dayStart = startOfClinicDay(date, timezone).toISOString();
//       const dayEnd = startOfClinicDay(
//         addDays(date, 1),
//         timezone
//       ).toISOString();

//       return supabase
//         .from("appointments")
//         .select("id", { count: "exact", head: true })
//         .gte("starts_at", dayStart)
//         .lt("starts_at", dayEnd);
//     })
//   );

//   const dailyTrend = trendDates.map((date, index) => ({
//     date,
//     count: getCount(
//       trendResults[index],
//       `Daily trend ${date}`
//     ),
//   }));

//   return (
//     <ReportsClient
//       timezone={timezone}
//       startDate={startDate}
//       endDate={endDate}
//       appointmentTotal={appointmentTotal}
//       appointmentStatuses={appointmentStatuses}
//       patientCount={patientCount}
//       inquiryTotal={inquiryTotal}
//       inquiryStatuses={inquiryStatuses}
//       popularTreatments={popularTreatments}
//       dailyTrend={dailyTrend}
//     />
//   );
// }









// import { connection } from "next/server";
import { requireOwner } from "../../../lib/auth";
import { io } from "next/cache";
export const instant = false;
import {
  addDays,
  isValidDateKey,
  todayInTimezone,
} from "../../../lib/booking";
import {
  isValidTimeZone,
  startOfClinicDay,
} from "../../../lib/adminFormat";
import {
  APPOINTMENT_STATUSES,
  APPOINTMENT_STATUS_LABELS,
  INQUIRY_STATUSES,
  INQUIRY_STATUS_LABELS,
} from "../../../lib/statuses";
import ReportsClient from "./reports-client";

export const metadata = { title: "Reports | Clinic Admin" };

type SearchParams = Promise<{
  range?: string;
  start?: string;
  end?: string;
}>;

const DEFAULT_TIMEZONE = "America/Chicago";

function validRange(start: string, end: string) {
  if (!isValidDateKey(start) || !isValidDateKey(end) || start > end) {
    return false;
  }

  const days =
    (Date.parse(`${end}T00:00:00Z`) -
      Date.parse(`${start}T00:00:00Z`)) /
    86400000;

  return days <= 365;
}

function getCount(result: {
  count: number | null;
  error: { message: string } | null;
}, label: string): number | null {
  if (result.error) {
    console.error(`[admin reports] ${label}:`, result.error.message);
    return null;
  }

  return result.count ?? 0;
}

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  // await connection();

  const { supabase } = await requireOwner();
  const params = await searchParams;
  await io(); // tells Next.js the date below is read at request time
  // Read the clinic's timezone.
  const settingsResult = await supabase
    .from("clinic_settings")
    .select("timezone")
    .eq("id", true)
    .maybeSingle();

  if (settingsResult.error) {
    console.error(
      "[admin reports] Clinic settings:",
      settingsResult.error.message
    );
  }

  const savedTimezone = settingsResult.data?.timezone ?? "";
  const timezone = isValidTimeZone(savedTimezone)
    ? savedTimezone
    : DEFAULT_TIMEZONE;

  const today = todayInTimezone(timezone);

  // Select the report period.
  let startDate: string;
  let endDate: string;

  if (
    params.range === "custom" &&
    params.start &&
    params.end &&
    validRange(params.start, params.end)
  ) {
    startDate = params.start;
    endDate = params.end;
  } else if (params.range === "next30") {
    // Upcoming bookings: today and the next 29 days.
    startDate = today;
    endDate = addDays(today, 29);
  } else if (
    params.range === "7d" ||
    params.range === "30d" ||
    params.range === "90d"
  ) {
    // Looking back from today.
    const days =
      params.range === "7d" ? 7 :
      params.range === "90d" ? 90 :
      30;

    endDate = today;
    startDate = addDays(today, -(days - 1));
  } else {
    // Default: 30 days back and 30 days ahead, so new bookings show up.
    startDate = addDays(today, -30);
    endDate = addDays(today, 30);
  }

  const startIso = startOfClinicDay(startDate, timezone).toISOString();
  const endIso = startOfClinicDay(
    addDays(endDate, 1),
    timezone
  ).toISOString();

  // Count appointments by status for the selected period.
  const statusResults = await Promise.all(
    APPOINTMENT_STATUSES.map((status) =>
      supabase
        .from("appointments")
        .select("id", { count: "exact", head: true })
        .eq("status", status)
        .gte("starts_at", startIso)
        .lt("starts_at", endIso)
    )
  );

  const appointmentStatuses = APPOINTMENT_STATUSES.map(
    (status, index) => ({
      status,
      label: APPOINTMENT_STATUS_LABELS[status],
      count: getCount(
        statusResults[index],
        `Appointment status ${status}`
      ),
    })
  );

  const appointmentTotal = appointmentStatuses.every(
    (item) => item.count !== null
  )
    ? appointmentStatuses.reduce(
        (sum, item) => sum + (item.count ?? 0),
        0
      )
    : null;

  // Patient and inquiry counts.
  const [
    patientsResult,
    inquiryTotalResult,
    inquiryStatusResults,
  ] = await Promise.all([
    supabase
      .from("patients")
      .select("id", { count: "exact", head: true })
      .gte("created_at", startIso)
      .lt("created_at", endIso),

    supabase
      .from("inquiries")
      .select("id", { count: "exact", head: true })
      .gte("created_at", startIso)
      .lt("created_at", endIso),

    Promise.all(
      INQUIRY_STATUSES.map((status) =>
        supabase
          .from("inquiries")
          .select("id", { count: "exact", head: true })
          .eq("status", status)
          .gte("created_at", startIso)
          .lt("created_at", endIso)
      )
    ),
  ]);

  const patientCount = getCount(
    patientsResult,
    "New patients"
  );

  const inquiryTotal = getCount(
    inquiryTotalResult,
    "Total inquiries"
  );

  const inquiryStatuses = INQUIRY_STATUSES.map(
    (status, index) => ({
      status,
      label: INQUIRY_STATUS_LABELS[status],
      count: getCount(
        inquiryStatusResults[index],
        `Inquiry status ${status}`
      ),
    })
  );

  // Find the most-booked treatments.
  const treatmentsResult = await supabase
    .from("treatments")
    .select("id, name")
    .order("sort_order", { ascending: true })
    .limit(20);

  let popularTreatments: {
    name: string;
    count: number | null;
  }[] = [];

  if (treatmentsResult.error) {
    console.error(
      "[admin reports] Treatments:",
      treatmentsResult.error.message
    );
  } else {
    const treatmentRows = treatmentsResult.data ?? [];

    const treatmentCounts = await Promise.all(
      treatmentRows.map((treatment) =>
        supabase
          .from("appointments")
          .select("id", { count: "exact", head: true })
          .eq("treatment_id", treatment.id)
          .gte("starts_at", startIso)
          .lt("starts_at", endIso)
      )
    );

    popularTreatments = treatmentRows
      .map((treatment, index) => ({
        name: treatment.name,
        count: getCount(
          treatmentCounts[index],
          `Treatment ${treatment.name}`
        ),
      }))
      .sort((a, b) => (b.count ?? -1) - (a.count ?? -1));
  }

  // Appointment trend for the 14 days ending on the selected end date.
  const trendDates = Array.from({ length: 14 }, (_, index) =>
    addDays(endDate, index - 13)
  );

  const trendResults = await Promise.all(
    trendDates.map((date) => {
      const dayStart = startOfClinicDay(date, timezone).toISOString();
      const dayEnd = startOfClinicDay(
        addDays(date, 1),
        timezone
      ).toISOString();

      return supabase
        .from("appointments")
        .select("id", { count: "exact", head: true })
        .gte("starts_at", dayStart)
        .lt("starts_at", dayEnd);
    })
  );

  const dailyTrend = trendDates.map((date, index) => ({
    date,
    count: getCount(
      trendResults[index],
      `Daily trend ${date}`
    ),
  }));

  return (
    <ReportsClient
      timezone={timezone}
      startDate={startDate}
      endDate={endDate}
      appointmentTotal={appointmentTotal}
      appointmentStatuses={appointmentStatuses}
      patientCount={patientCount}
      inquiryTotal={inquiryTotal}
      inquiryStatuses={inquiryStatuses}
      popularTreatments={popularTreatments}
      dailyTrend={dailyTrend}
    />
  );
}