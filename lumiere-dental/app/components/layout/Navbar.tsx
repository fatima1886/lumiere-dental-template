"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { clinic } from "@/config/clinic";
import { useBooking } from "../booking/BookingProvider";
import { CloseIcon, MenuIcon, ToothIcon } from "../ui/Icons";

/** Decides which menu item is highlighted for the current page. */
function isActive(href: string, pathname: string) {
  if (href === "/") return pathname === "/";
  if (href.startsWith("/#")) return false; // the Contact link is never "active"
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { openBooking } = useBooking();
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur-sm">
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-wide">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-brand-600">
            <ToothIcon />
          </span>
          <span>{clinic.name}</span>
        </Link>

        {/* Desktop links */}
        <ul className="hidden items-center gap-8 md:flex">
          {clinic.nav.map((item) => {
            const active = isActive(item.href, pathname);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`border-b-2 py-1 text-sm font-medium transition-colors ${
                    active
                      ? "border-brand-600 text-brand-700"
                      : "border-transparent text-muted hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="hidden items-center gap-5 md:flex">
          <Link href={clinic.adminLoginHref} className="text-sm text-muted transition-colors hover:text-ink">
            Admin Login
          </Link>
          <button
            type="button"
            onClick={() => openBooking()}
            className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
          >
            Book Appointment
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          className="rounded-full p-2 md:hidden"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
        >
          {menuOpen ? <CloseIcon width={24} height={24} /> : <MenuIcon width={24} height={24} />}
        </button>
      </nav>

      {/* Mobile menu panel */}
      {menuOpen && (
        <div id="mobile-menu" className="border-t border-line bg-white px-5 pb-5 md:hidden">
          <ul className="py-2">
            {clinic.nav.map((item) => {
              const active = isActive(item.href, pathname);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`block py-3 font-medium ${active ? "text-brand-700" : "text-ink"}`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link href={clinic.adminLoginHref} onClick={() => setMenuOpen(false)} className="block py-3 text-muted">
                Admin Login
              </Link>
            </li>
          </ul>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              openBooking();
            }}
            className="w-full rounded-full bg-brand-600 py-3 font-semibold text-white hover:bg-brand-700"
          >
            Book Appointment
          </button>
        </div>
      )}
    </header>
  );
}