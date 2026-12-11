import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { clinic } from "@/config/clinic";
import { SiteChrome } from "./components/layout/SiteChrome";
import "./globals.css";

// next/font downloads Inter at build time and serves it from your own site.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: `${clinic.name} | Modern Dental Care`,
  description: clinic.tagline,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable} data-scroll-behavior="smooth">
      <body>
        {/* SiteChrome adds the navbar, footer and booking wizard on public pages
            and stays out of the way on /admin pages. */}
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}