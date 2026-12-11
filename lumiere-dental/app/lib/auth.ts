import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";

/**
 * Returns the logged-in OWNER, or null.
 *
 * Two checks, both on the server:
 *   1. getUser() asks Supabase to verify the login (cookies alone are not trusted).
 *   2. is_owner() (the database function from 0002_rls.sql) confirms this user
 *      has a row in owner_profiles.
 *
 * The returned `supabase` client acts AS the owner, so Row Level Security still
 * applies to every query made with it. Use it for all dashboard data.
 * Never use the secret-key client for dashboard pages.
 */
export const getOwnerSession = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: isOwner, error } = await supabase.rpc("is_owner");
  if (error || isOwner !== true) return null;

  return { user, supabase };
});

/**
 * Call this at the top of EVERY admin page and EVERY admin server action.
 * (Layouts alone are not enough: Next.js does not re-run a layout when you
 * move between pages that share it.)
 */
export async function requireOwner() {
  const session = await getOwnerSession();
  if (!session) redirect("/admin/login");
  return session;
}

/** Only allows redirects to pages inside /admin (blocks "open redirect" tricks). */
export function safeAdminPath(value: unknown): string {
  if (typeof value !== "string") return "/admin";
  if (!value.startsWith("/admin")) return "/admin";
  if (value.startsWith("//") || value.includes("\\")) return "/admin";
  if (value.startsWith("/admin/login")) return "/admin";
  return value.slice(0, 200);
}