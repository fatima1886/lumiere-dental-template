import type { ComponentType } from "react";
import {
  IconCalendar,
  IconChart,
  IconClock,
  IconMail,
  IconOverview,
  IconSliders,
  IconSparkle,
  IconUsers,
} from "./icons";

export type NavItem = {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
};

/** The sidebar menu. Add a new dashboard section here and it appears everywhere. */
export const adminNav: NavItem[] = [
  { label: "Overview", href: "/admin", icon: IconOverview },
  { label: "Appointments", href: "/admin/appointments", icon: IconCalendar },
  { label: "Inquiries", href: "/admin/inquiries", icon: IconMail },
  { label: "Patients", href: "/admin/patients", icon: IconUsers },
  { label: "Treatments", href: "/admin/treatments", icon: IconSparkle },
  { label: "Availability & Schedule", href: "/admin/availability", icon: IconClock },
  { label: "Reports", href: "/admin/reports", icon: IconChart },
  { label: "Clinic Settings", href: "/admin/settings", icon: IconSliders },
];

/** Overview is only active on /admin itself. Other items stay active on their sub-pages. */
export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function titleForPath(pathname: string): string {
  return adminNav.find((item) => isActivePath(pathname, item.href))?.label ?? "Admin";
}