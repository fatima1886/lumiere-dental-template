"use client";

import { usePathname } from "next/navigation";
import { BookingProvider } from "../booking/BookingProvider";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

/**
 * The public website's frame (navbar, footer, booking wizard).
 * The private /admin area has its own screens, so it skips this frame.
 */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) {
    return <>{children}</>;
  }

  return (
    <BookingProvider>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </BookingProvider>
  );
}