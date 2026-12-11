"use server";

import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";

export type ResetState = { error?: string };

export async function updatePassword(
  _previous: ResetState,
  formData: FormData,
): Promise<ResetState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (password.length < 10) return { error: "Please use at least 10 characters." };
  if (password.length > 72) return { error: "Please use no more than 72 characters." };
  if (password !== confirm) return { error: "The two passwords do not match." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "This reset link has expired. Please request a new one." };
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (error.code === "same_password") {
      return { error: "Please choose a password you have not used before." };
    }
    console.error("Password update failed:", error.message);
    return { error: "We could not update your password. Please try again." };
  }

  // The owner check happens again on /admin, so a non-owner is sent back to sign in.
  redirect("/admin");
}