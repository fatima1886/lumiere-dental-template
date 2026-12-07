/**
 * CENTRAL CLINIC CONFIGURATION
 * ----------------------------------------------------------------------
 * Everything that is specific to ONE clinic lives in this file (and in the
 * colour tokens in globals.css). To customise the template for a new
 * client, edit this file and swap the photos in /public/images.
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
} as const;

export function formatAddress() {
  const { street, city, state, zip } = clinic.address;
  return `${street}, ${city}, ${state} ${zip}`;
}