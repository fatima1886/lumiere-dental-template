// /**
//  * CENTRAL CLINIC CONFIGURATION
//  * ----------------------------------------------------------------------
//  * Everything that is specific to ONE clinic lives in this file (and in the
//  * colour tokens in globals.css). To customise the template for a new
//  * client, edit this file and swap the photos in /public/images.
//  *
//  * All values below are FICTIONAL demo data.
//  */
// export const clinic = {
//   name: "LUMIÈRE Dental",
//   shortName: "LUMIÈRE",
//   copyrightYear: 2026,
//   tagline: "Gentle, modern dental care for the whole family.",
//   phone: "(555) 010-2030",
//   email: "hello@lumieredental.example",
//   address: {
//     street: "123 Maple Avenue, Suite 200",
//     city: "Springfield",
//     state: "IL",
//     zip: "62701",
//   },
//   hours: [
//     { days: "Monday – Friday", time: "8:00 AM – 5:00 PM" },
//     { days: "Saturday", time: "9:00 AM – 1:00 PM" },
//     { days: "Sunday", time: "Closed" },
//   ],
//   nav: [
//     { label: "Home", href: "/" },
//     { label: "About", href: "/about" },
//     { label: "Treatments", href: "/treatments" },
//        { label: "Contact", href: "/contact" },
//   ],
//   adminLoginHref: "/admin/login", // page will be built in a later task
//   images: {
//     hero: "/images/hero.jpg",
//     about: "/images/about.jpg",
//   },
// } as const;

// export function formatAddress() {
//   const { street, city, state, zip } = clinic.address;
//   return `${street}, ${city}, ${state} ${zip}`;
// }








/**
 * CENTRAL CLINIC CONFIGURATION
 * ----------------------------------------------------------------------
 * Everything that is specific to ONE clinic lives in this file (and in the
 * colour tokens in globals.css). To customise the template for a new
 * client, edit this file and swap the photos in /public/images.
 *
 * Never put passwords or API keys in this file. It can be sent to the browser.
 * Secrets go in .env.local (and in Vercel's Environment Variables).
 *
 * All values below are FICTIONAL demo data.
 */
export const clinic = {
  name: "LUMIÈRE Dental",
  shortName: "LUMIÈRE",
  copyrightYear: 2026,
  tagline: "Gentle, modern dental care for the whole family.",
  phone: "(555) 010-2030",
  email: "hello@lumieredental.example",
  address: {
    street: "123 Maple Avenue, Suite 200",
    city: "Springfield",
    state: "IL",
    zip: "62701",
  },
  hours: [
    { days: "Monday – Friday", time: "8:00 AM – 5:00 PM" },
    { days: "Saturday", time: "9:00 AM – 1:00 PM" },
    { days: "Sunday", time: "Closed" },
  ],
  nav: [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Treatments", href: "/treatments" },
    { label: "Contact", href: "/contact" },
  ],
  adminLoginHref: "/admin/login", // page will be built in a later task
  images: {
    hero: "/images/hero.jpg",
    about: "/images/about.jpg",
  },

  /* ---------- Added for email and reuse ---------- */

  /** The public address of the website. Set NEXT_PUBLIC_SITE_URL in .env.local / Vercel. */
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",

  /** Leave a link as "" to hide it. */
  social: {
    facebook: "",
    instagram: "",
  },

  /**
   * Emails cannot read globals.css, so the brand colours are repeated here as
   * plain hex codes. Keep them the same as the --color-brand-* values in globals.css.
   */
  brand: {
    primary: "#0f7e85", // --color-brand-600
    primaryDark: "#0d666c", // --color-brand-700
    soft: "#effafa", // --color-brand-50
    ink: "#12232e", // --color-ink
    muted: "#4f6270", // --color-muted
    line: "#e3e9ed", // --color-line
    surface: "#f5f8fa", // --color-surface
  },

  outgoingEmail: {
    /** The name patients see as the sender. The address comes from EMAIL_FROM_ADDRESS. */
    fromName: "LUMIÈRE Dental",
    /** Optional logo for emails: a full https:// link to a PNG or JPG. "" shows the clinic name instead. */
    logoUrl: "",
  },
} as const;

export function formatAddress() {
  const { street, city, state, zip } = clinic.address;
  return `${street}, ${city}, ${state} ${zip}`;
}