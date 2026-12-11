import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";
import { AuthCard } from "../components/AuthCard";
import { ResetPasswordForm } from "./ResetPasswordForm";

export const metadata = { title: "Choose a new password | Clinic Admin" };
// Private page: it always waits for the login check, so it may load normally.
export const instant = false;

export default async function ResetPasswordPage() {
  // This page only works right after clicking a valid reset link.
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/forgot-password?error=link");

  return (
    <AuthCard title="Choose a new password" subtitle="Pick a strong password you do not use anywhere else.">
      <ResetPasswordForm />
    </AuthCard>
  );
}