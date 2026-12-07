import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { clinic } from "@/config/clinic";
import { BookingProvider } from "./components/booking/BookingProvider";
import { Navbar } from "./components/layout/Navbar";
import { Footer } from "./components/layout/Footer";
import "./globals.css";

// next/font downloads Inter at build time and serves it from your own site.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: `${clinic.name} | Modern Dental Care`,
  description: clinic.tagline,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        {/* The provider lets any button on any page open the booking wizard.
            Navbar and Footer live here so every page shares them. */}
        <BookingProvider>
          <Navbar />
          <main>{children}</main>
          <Footer />
        </BookingProvider>
      </body>
    </html>
  );
}