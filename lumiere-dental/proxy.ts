import type { NextRequest } from "next/server";
import { updateSession } from "./app/lib/supabase/session";

/**
 * Next.js 16 runs this file (it used to be called middleware.ts) before every
 * /admin request. It keeps the owner's login fresh and sends logged-out
 * visitors to the login page.
 *
 * This is only the FIRST lock. The real security checks happen again on the
 * server inside every admin page and every server action (see app/lib/auth.ts).
 */
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Only /admin is touched. The public website is not affected at all.
  matcher: ["/admin", "/admin/:path*"],
};