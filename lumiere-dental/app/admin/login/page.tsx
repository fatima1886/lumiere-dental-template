import { redirect } from "next/navigation";
import { getOwnerSession, safeAdminPath } from "../../lib/auth";
import { AuthCard } from "../components/AuthCard";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Sign in | Clinic Admin" };
// Private page: it always waits for the login check, so it may load normally.
export const instant = false;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const destination = safeAdminPath(next);

  // Already signed in as the owner? Skip the form.
  if (await getOwnerSession()) redirect(destination);

  return (
    <AuthCard title="Owner sign in" subtitle="Sign in to manage your clinic.">
      <LoginForm next={destination} />
    </AuthCard>
  );
}