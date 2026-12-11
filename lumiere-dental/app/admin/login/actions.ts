"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";
import { isRateLimited } from "../../lib/rateLimit";
import { safeAdminPath } from "../../lib/auth";

export type LoginState = { error?: string };

// One message for every failure, so nobody can discover which emails exist.
const GENERIC_ERROR = "That email or password is not correct.";

export async function signIn(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  // Slow down password guessing (best effort; Supabase also rate-limits logins).
  if (isRateLimited(`admin-login:${ip}`, 8, 10 * 60 * 1000)) {
    return { error: "Too many attempts. Please wait a few minutes and try again." };
  }

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password || email.length > 254 || password.length > 200) {
    return { error: GENERIC_ERROR };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: GENERIC_ERROR };

  // A valid Supabase login is NOT enough. The account must also be the clinic owner.
  const { data: isOwner } = await supabase.rpc("is_owner");
  if (isOwner !== true) {
    await supabase.auth.signOut();
    return { error: GENERIC_ERROR };
  }

  redirect(safeAdminPath(formData.get("next")));
}