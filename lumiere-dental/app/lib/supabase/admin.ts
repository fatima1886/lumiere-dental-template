import "server-only"; // building fails if a browser file ever imports this one
import { createClient } from "@supabase/supabase-js";

/**
 * Supabase client that uses the SECRET key. It bypasses Row Level Security,
 * so it may only be used in server code (route handlers, server actions),
 * and only for narrow, validated operations.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local (restart the dev server after editing it).",
    );
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}