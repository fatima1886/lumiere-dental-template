
"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "../../../lib/auth";
import {
  INQUIRY_STATUSES,
  type InquiryStatus,
} from "../../../lib/statuses";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function validId(id: string) {
  return typeof id === "string" && UUID_PATTERN.test(id);
}

export async function updateInquiryStatus(
  id: string,
  status: InquiryStatus,
) {
  if (!validId(id) || !INQUIRY_STATUSES.includes(status)) {
    return { ok: false, message: "Invalid inquiry or status." };
  }

  const { supabase } = await requireOwner();

  const { data, error } = await supabase
    .from("inquiries")
    .update({ status })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    console.error("Inquiry status update failed:", error?.message);
    return {
      ok: false,
      message: "Could not update the inquiry status.",
    };
  }

  revalidatePath("/admin/inquiries");
  revalidatePath("/admin");

  return { ok: true };
}

export async function updateInquiryNote(
  id: string,
  note: string,
) {
  if (!validId(id) || typeof note !== "string" || note.length > 2000) {
    return { ok: false, message: "Invalid inquiry note." };
  }

  const { supabase } = await requireOwner();

  const { data, error } = await supabase
    .from("inquiries")
  .update({ owner_note: note.trim() })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    console.error("Inquiry note update failed:", error?.message);
    return {
      ok: false,
      message: "Could not save the private note.",
    };
  }

  revalidatePath("/admin/inquiries");

  return { ok: true };
}

export async function deleteInquiry(id: string) {
  if (!validId(id)) {
    return { ok: false, message: "Invalid inquiry." };
  }

  const { supabase } = await requireOwner();

  const { data, error } = await supabase
    .from("inquiries")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    console.error("Inquiry deletion failed:", error?.message);
    return {
      ok: false,
      message: "Could not delete the inquiry.",
    };
  }

  revalidatePath("/admin/inquiries");
  revalidatePath("/admin");

  return { ok: true };
}
