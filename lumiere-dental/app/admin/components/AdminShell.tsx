"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { signOut } from "../actions";
import { adminNav, isActivePath, titleForPath } from "./nav";
import {
  IconChevronDown,
  IconChevronsLeft,
  IconExternal,
  IconLogout,
  IconMenu,
  IconX,
} from "./icons";

type Props = {
  clinicName: string;
  ownerName: string;
  ownerEmail: string;
  children: React.ReactNode;
};

function initialsOf(name: string): string {
  const letters = name
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase());
  return letters.join("") || "O";
}

function Brand({ clinicName, collapsed }: { clinicName: string; collapsed: boolean }) {
  return (
    <div
      className={`flex h-16 shrink-0 items-center gap-3 border-b border-line ${
        collapsed ? "justify-center px-3" : "px-5"
      }`}
    >
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-base font-bold text-white"
      >
        {clinicName.charAt(0)}
      </span>
      {collapsed ? <span className="sr-only">{clinicName}</span> : (
        <span className="truncate text-base font-semibold text-ink">{clinicName}</span>
      )}
    </div>
  );
}

function NavList({
  pathname,
  collapsed,
  onNavigate,
}: {
  pathname: string;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Main" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      {adminNav.map((item) => {
        const active = isActivePath(pathname, item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            title={collapsed ? item.label : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              collapsed ? "justify-center" : ""
            } ${
              active
                ? "bg-brand-50 text-brand-700"
                : "text-muted hover:bg-surface hover:text-ink"
            }`}
          >
            <Icon className="h-5 w-5 shrink-0" />
            <span className={collapsed ? "sr-only" : "truncate"}>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function LogoutButton({ collapsed }: { collapsed: boolean }) {
  return (
    <form action={signOut} className="border-t border-line p-3">
      <button
        type="submit"
        title={collapsed ? "Log out" : undefined}
        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-ink ${
          collapsed ? "justify-center" : ""
        }`}
      >
        <IconLogout className="h-5 w-5 shrink-0" />
        <span className={collapsed ? "sr-only" : ""}>Log out</span>
      </button>
    </form>
  );
}

export function AdminShell({ clinicName, ownerName, ownerEmail, children }: Props) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false); // desktop sidebar
  const [drawerOpen, setDrawerOpen] = useState(false); // mobile menu
  const [profileOpen, setProfileOpen] = useState(false);

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Mobile menu: Escape closes it, the page behind it stops scrolling,
  // keyboard focus moves into it, and it closes if the window becomes wide.
  useEffect(() => {
    if (!drawerOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const wide = window.matchMedia("(min-width: 1024px)");
    const onWide = () => {
      if (wide.matches) setDrawerOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    wide.addEventListener("change", onWide);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      wide.removeEventListener("change", onWide);
      document.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen]);

  // Profile menu: closes on Escape or a click anywhere outside it.
  useEffect(() => {
    if (!profileOpen) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!profileRef.current?.contains(event.target as Node)) setProfileOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setProfileOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [profileOpen]);

  const title = titleForPath(pathname);

  return (
    <div className="min-h-screen">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-md"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-line bg-white transition-[width] duration-200 lg:flex ${
          collapsed ? "w-[4.5rem]" : "w-64"
        }`}
      >
        <Brand clinicName={clinicName} collapsed={collapsed} />
        <NavList pathname={pathname} collapsed={collapsed} />
        <LogoutButton collapsed={collapsed} />
      </aside>

      {/* Mobile menu */}
      {drawerOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-ink/40"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Main menu"
            className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl"
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
              <span className="truncate text-base font-semibold text-ink">{clinicName}</span>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  menuButtonRef.current?.focus();
                }}
                aria-label="Close menu"
                className="rounded-lg p-2 text-muted hover:bg-surface hover:text-ink"
              >
                <IconX />
              </button>
            </div>
            <NavList
              pathname={pathname}
              collapsed={false}
              onNavigate={() => setDrawerOpen(false)}
            />
            <LogoutButton collapsed={false} />
          </aside>
        </div>
      ) : null}

      <div
        className={`min-h-screen transition-[padding] duration-200 ${
          collapsed ? "lg:pl-[4.5rem]" : "lg:pl-64"
        }`}
      >
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-line bg-white px-4 sm:px-6">
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            className="rounded-lg p-2 text-muted hover:bg-surface hover:text-ink lg:hidden"
          >
            <IconMenu />
          </button>

          <button
            type="button"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-pressed={collapsed}
            className="hidden rounded-lg p-2 text-muted hover:bg-surface hover:text-ink lg:inline-flex"
          >
            <IconChevronsLeft
              className={`h-5 w-5 transition-transform ${collapsed ? "rotate-180" : ""}`}
            />
          </button>

          <span className="truncate text-base font-semibold text-brand-700 sm:hidden">
            {title}
          </span>
          <nav aria-label="Breadcrumb" className="hidden min-w-0 sm:block">
            <ol className="flex items-center gap-2 text-sm">
              <li className="text-muted">{clinicName}</li>
              <li aria-hidden="true" className="text-muted">
                /
              </li>
              <li aria-current="page" className="truncate font-semibold text-ink">
                {title}
              </li>
            </ol>
          </nav>

          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-surface hover:text-ink md:inline-flex"
            >
              View website
              <IconExternal className="h-4 w-4" />
              <span className="sr-only">(opens in a new tab)</span>
            </Link>

            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((value) => !value)}
                aria-expanded={profileOpen}
                aria-controls="profile-menu"
                className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-surface sm:pr-2"
              >
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700"
                >
                  {initialsOf(ownerName || ownerEmail)}
                </span>
                <span className="hidden max-w-40 truncate text-sm font-medium text-ink md:block">
                  {ownerName || ownerEmail}
                </span>
                <IconChevronDown className="hidden h-4 w-4 text-muted sm:block" />
                <span className="sr-only">Account menu</span>
              </button>

              {profileOpen ? (
                <div
                  id="profile-menu"
                  className="absolute right-0 mt-2 w-64 rounded-xl border border-line bg-white p-1 shadow-lg"
                >
                  <div className="border-b border-line px-3 py-2.5">
                    <p className="text-xs text-muted">Signed in as</p>
                    <p className="truncate text-sm font-medium text-ink">{ownerName || "Clinic owner"}</p>
                    <p className="truncate text-xs text-muted">{ownerEmail}</p>
                  </div>
                  <Link
                    href="/admin/settings"
                    onClick={() => setProfileOpen(false)}
                    className="mt-1 block rounded-lg px-3 py-2 text-sm text-ink hover:bg-surface"
                  >
                    Clinic settings
                  </Link>
                  <form action={signOut}>
                    <button
                      type="submit"
                      className="block w-full rounded-lg px-3 py-2 text-left text-sm text-ink hover:bg-surface"
                    >
                      Log out
                    </button>
                  </form>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        <main id="main-content" className="p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}