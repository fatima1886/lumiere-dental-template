import { AuthCard } from "../components/AuthCard";
import { ForgotPasswordForm } from "./ForgotPasswordForm";

export const metadata = { title: "Reset password | Clinic Admin" };
// Private page: it always waits for the login check, so it may load normally.
export const instant = false;

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <AuthCard
      title="Reset your password"
      subtitle="Enter your email and we will send you a link to choose a new password."
    >
      <ForgotPasswordForm linkProblem={error === "link"} />
    </AuthCard>
  );
}