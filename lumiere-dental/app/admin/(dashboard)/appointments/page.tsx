
// import { requireOwner } from "../../../lib/auth";
// import { LoadError } from "../../components/ui";
// import AppointmentsClient, {
//   type AppointmentRow,
// } from "./appointments-client";

// export const metadata = {
//   title: "Appointments | Clinic Admin",
// };

// export const instant = false;

// export default async function AppointmentsPage() {
//   const { supabase } = await requireOwner();

//   const [appointmentsResult, settingsResult] = await Promise.all([
//     supabase
//       .from("appointments")
//       .select(`
//         id,
//         starts_at,
//         ends_at,
//         status,
//         patient:patients(id, full_name, email, phone),
//         treatment:treatments(id, name),
//         dentist:dentists(id, full_name)
//       `)
//       .order("starts_at", { ascending: false })
//       .limit(500),

//     supabase
//       .from("clinic_settings")
//       .select("timezone")
//       .eq("id", true)
//       .maybeSingle(),
//   ]);

//   if (appointmentsResult.error) {
//     console.error(
//       "Appointments load failed:",
//       appointmentsResult.error.message
//     );
//     return <LoadError what="appointments" />;
//   }

//   if (settingsResult.error) {
//     console.error(
//       "Clinic timezone load failed:",
//       settingsResult.error.message
//     );
//   }

//   const rows = (appointmentsResult.data ?? []).map((row: any) => ({
//     id: row.id,
//     starts_at: row.starts_at,
//     ends_at: row.ends_at,
//     status: row.status,
//     patient: Array.isArray(row.patient)
//       ? row.patient[0] ?? null
//       : row.patient,
//     treatment: Array.isArray(row.treatment)
//       ? row.treatment[0] ?? null
//       : row.treatment,
//     dentist: Array.isArray(row.dentist)
//       ? row.dentist[0] ?? null
//       : row.dentist,
//   })) as AppointmentRow[];

//   return (
//     <AppointmentsClient
//       initialRows={rows}
//       timezone={settingsResult.data?.timezone || "America/Chicago"}
//     />
//   );
// }








import { requireOwner } from "../../../lib/auth";
import { LoadError } from "../../components/ui";
import AppointmentsClient, {
  type AppointmentRow,
} from "./appointments-client";

export const metadata = {
  title: "Appointments | Clinic Admin",
};

export const instant = false;

export default async function AppointmentsPage() {
  const { supabase } = await requireOwner();

  const [appointmentsResult, settingsResult] = await Promise.all([
    supabase
      .from("appointments")
      .select(`
        id,
        starts_at,
        ends_at,
        status,
        patient:patients(id, full_name, email, phone),
        treatment:treatments(id, name),
        dentist:dentists(id, full_name),
        emails:appointment_emails(kind, status)
      `)
      .order("starts_at", { ascending: false })
      .limit(500),

    supabase
      .from("clinic_settings")
      .select("timezone")
      .eq("id", true)
      .maybeSingle(),
  ]);

  if (appointmentsResult.error) {
    console.error(
      "Appointments load failed:",
      appointmentsResult.error.message
    );
    return <LoadError what="appointments" />;
  }

  if (settingsResult.error) {
    console.error(
      "Clinic timezone load failed:",
      settingsResult.error.message
    );
  }

  const rows = (appointmentsResult.data ?? []).map((row: any) => {
    const emails: { kind: string; status: string }[] = Array.isArray(row.emails)
      ? row.emails
      : row.emails
        ? [row.emails]
        : [];

    return {
      id: row.id,
      starts_at: row.starts_at,
      ends_at: row.ends_at,
      status: row.status,
      patient: Array.isArray(row.patient)
        ? row.patient[0] ?? null
        : row.patient,
      treatment: Array.isArray(row.treatment)
        ? row.treatment[0] ?? null
        : row.treatment,
      dentist: Array.isArray(row.dentist)
        ? row.dentist[0] ?? null
        : row.dentist,
      email_status:
        emails.find((item) => item.kind === "confirmation")?.status ?? null,
    };
  }) as AppointmentRow[];

  return (
    <AppointmentsClient
      initialRows={rows}
      timezone={settingsResult.data?.timezone || "America/Chicago"}
    />
  );
}
