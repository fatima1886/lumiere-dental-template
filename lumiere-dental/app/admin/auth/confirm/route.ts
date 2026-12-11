import { redirect } from "next/navigation";
import { createClient } from "../../../lib/supabase/server";

/**
 * The page the password-reset email link lands on.
 * It turns the one-time link from the email into a real login, then sends
 * the owner to the "choose a new password" page.
 *
 * Supports both link styles Supabase can send:
 *   ?token_hash=...&type=recovery   (works on any device; needs the email template edit)
 *   ?code=...                       (default; must be opened in the same browser that asked)
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const code = searchParams.get("code");

  const supabase = await createClient();
  let ok = false;

  if (tokenHash && type === "recovery") {
    const { error } = await supabase.auth.verifyOtp({ type: "recovery", token_hash: tokenHash });
    ok = !error;
  } else if (code && code.length < 200) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
  }

  // redirect() works by throwing, so it must stay outside any try/catch.
  redirect(ok ? "/admin/reset-password" : "/admin/forgot-password?error=link");
}