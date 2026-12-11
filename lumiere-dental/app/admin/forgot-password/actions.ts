"use server";

import { headers } from "next/headers";
import { createClient } from "../../lib/supabase/server";
import { isRateLimited } from "../../lib/rateLimit";

export type ForgotState = { error?: string; sent?: boolean };

export async function requestPasswordReset(
  _previous: ForgotState,
  formData: FormData,
): Promise<ForgotState> {
  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  if (isRateLimited(`admin-reset:${ip}`, 5, 10 * 60 * 1000)) {
    return { error: "Too many requests. Please wait a few minutes and try again." };
  }

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return { error: "Please enter a valid email address." };
  }

  // Prefer the fixed site address from settings. Fall back to the request's own.
  const origin =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
    requestHeaders.get("origin") ||
    `https://${requestHeaders.get("host") ?? "localhost:3000"}`;

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/admin/auth/confirm`,
  });
  if (error) console.error("Password reset request failed:", error.message);

  // Always the same answer, whether or not the email has an account.
  return { sent: true };
}