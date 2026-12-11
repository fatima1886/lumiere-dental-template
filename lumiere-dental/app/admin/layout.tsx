import { Suspense } from "react";
import type { Metadata } from "next";

// Keep the private area out of Google.
export const metadata: Metadata = {
  title: "Clinic Admin",
  robots: { index: false, follow: false },
};

/**
 * Every admin page reads the visitor's login cookies, which can only be known
 * at request time. Next.js (with Cache Components on) requires a <Suspense>
 * boundary around anything like that, so it can show this fallback first.
 */
function AdminLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center" role="status">
      <p className="text-sm text-muted">Loading…</p>
    </div>
  );
}

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-surface text-ink">
      <Suspense fallback={<AdminLoading />}>{children}</Suspense>
    </div>
  );
}