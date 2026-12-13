
// "use server";

// import { revalidatePath } from "next/cache";
// import { requireOwner } from "../../../lib/auth";
// import {
//   APPOINTMENT_STATUSES,
//   type AppointmentStatus,
// } from "../../../lib/statuses";

// const UUID =
//   /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// export async function setAppointmentStatus(
//   id: string,
//   status: AppointmentStatus
// ) {
//   if (!UUID.test(id) || !APPOINTMENT_STATUSES.includes(status)) {
//     return {
//       ok: false,
//       message: "Invalid appointment or status.",
//     };
//   }

//   const { supabase } = await requireOwner();

//   const { data, error } = await supabase
//     .from("appointments")
//     .update({ status })
//     .eq("id", id)
//     .select("id")
//     .maybeSingle();

//   if (error || !data) {
//     console.error(
//       "Appointment status update failed:",
//       error?.message
//     );

//     return {
//       ok: false,
//       message: "Could not update appointment.",
//     };
//   }

//   revalidatePath("/admin/appointments");
//   revalidatePath("/admin");
//   revalidatePath("/admin/reports");

//   return { ok: true };
// }






"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "../../../lib/auth";
import {
  APPOINTMENT_STATUSES,
  APPOINTMENT_STATUS_LABELS,
  type AppointmentStatus,
} from "../../../lib/statuses";
import { sendConfirmationEmail, type EmailResult } from "../../../lib/email/sendAppointmentEmail";

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** What the screen needs back. `email` is only set when an email was attempted or skipped. */
export type StatusResult = {
  ok: boolean;
  message: string;
  email?: "sent" | "failed" | "skipped";
};

function refreshPages() {
  revalidatePath("/admin/appointments");
  revalidatePath("/admin");
  revalidatePath("/admin/reports");
  revalidatePath("/admin/patients", "layout");
}

/** One plain-English sentence that combines the status change and the email result. */
function describe(base: string, email: EmailResult): string {
  if (email.outcome === "sent") return `${base} A confirmation email was sent to ${email.to}.`;
  if (email.outcome === "skipped") return `${base} ${email.reason}`;
  return `${base} The confirmation email could not be sent: ${email.reason} Use "Resend email" to try again.`;
}

export async function setAppointmentStatus(
  id: string,
  status: AppointmentStatus
): Promise<StatusResult> {
  if (!UUID.test(id) || !APPOINTMENT_STATUSES.includes(status)) {
    return {
      ok: false,
      message: "Invalid appointment or status.",
    };
  }

  const { supabase } = await requireOwner();

  // 1. What is the status right now? (We need it to know if this is pending -> confirmed.)
  const { data: current, error: readError } = await supabase
    .from("appointments")
    .select("status")
    .eq("id", id)
    .maybeSingle();

  if (readError || !current) {
    console.error("Appointment lookup failed:", readError?.message);
    return { ok: false, message: "Could not find this appointment. Please refresh the page." };
  }

  const previous = current.status as AppointmentStatus;

  // 2. Saving the same status again changes nothing and sends nothing.
  if (previous === status) {
    return {
      ok: true,
      message: `This appointment is already ${APPOINTMENT_STATUS_LABELS[status]}.`,
    };
  }

  // 3. Change the status, but only if it is STILL what we just read.
  //    If two clicks arrive together, only one of them changes the row.
  const { data, error } = await supabase
    .from("appointments")
    .update({ status })
    .eq("id", id)
    .eq("status", previous)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Appointment status update failed:", error.code, error.message);
    return {
      ok: false,
      message:
        error.code === "23P01"
          ? "That time was booked by someone else, so this appointment cannot be reopened."
          : "Could not update appointment.",
    };
  }

  if (!data) {
    return {
      ok: false,
      message: "This appointment was just changed by someone else. Please refresh the page.",
    };
  }

  // 4. Only pending -> confirmed sends the confirmation email.
  //    The status is already saved, so an email problem can never undo it.
  if (previous === "pending" && status === "confirmed") {
    const email = await sendConfirmationEmail(supabase, id);
    refreshPages();
    return {
      ok: true,
      message: describe("Appointment confirmed.", email),
      email: email.outcome,
    };
  }

  refreshPages();
  return { ok: true, message: "Appointment status updated successfully." };
}

/**
 * Sends (or retries) the confirmation email for an appointment that is already
 * confirmed. Used by the "Send email" / "Resend email" button.
 * It will not send again if the email was already sent.
 */
export async function resendConfirmationEmail(id: string): Promise<StatusResult> {
  if (!UUID.test(id)) {
    return { ok: false, message: "Invalid appointment." };
  }

  const { supabase } = await requireOwner();

  const { data, error } = await supabase
    .from("appointments")
    .select("status")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    console.error("Appointment lookup failed:", error?.message);
    return { ok: false, message: "Could not find this appointment. Please refresh the page." };
  }

  if (data.status !== "confirmed") {
    return { ok: false, message: "Only confirmed appointments get a confirmation email." };
  }

  const email = await sendConfirmationEmail(supabase, id);
  refreshPages();

  if (email.outcome === "sent") {
    return { ok: true, message: `Confirmation email sent to ${email.to}.`, email: "sent" };
  }
  if (email.outcome === "skipped") {
    return { ok: true, message: email.reason, email: "skipped" };
  }
  return {
    ok: false,
    message: `The confirmation email could not be sent: ${email.reason}`,
    email: "failed",
  };
}
