import Link from "next/link";
import { clinic } from "@/config/clinic";

/** Shared frame for the login, forgot-password and reset-password screens. */
export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <p className="mb-6 text-center text-lg font-bold tracking-wide text-brand-700">
          {clinic.name}
        </p>
        <div className="rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-semibold text-ink">{title}</h1>
          {subtitle ? <p className="mt-1 text-sm text-muted">{subtitle}</p> : null}
          <div className="mt-6">{children}</div>
        </div>
        <p className="mt-6 text-center text-sm text-muted">
          <Link href="/" className="underline underline-offset-2 hover:text-ink">
            Back to the website
          </Link>
        </p>
      </div>
    </div>
  );
}