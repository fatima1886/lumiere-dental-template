import Link from "next/link";
import { clinic, formatAddress } from "@/config/clinic";
import { treatments } from "@/data/treatment";
import { MailIcon, PhoneIcon, PinIcon } from "../ui/Icons";

export function Footer() {
  return (
    <footer id="contact" className="bg-ink text-white/80">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-lg font-semibold text-white">{clinic.name}</p>
          <p className="mt-3 text-sm">{clinic.tagline}</p>
        </div>

        <div>
          <h2 className="font-semibold text-white">Contact</h2>
          <ul className="mt-3 space-y-3 text-sm">
            <li className="flex gap-2">
              <PinIcon className="mt-0.5 shrink-0" width={18} height={18} />
              <span>{formatAddress()}</span>
            </li>
            <li className="flex gap-2">
              <PhoneIcon className="shrink-0" width={18} height={18} />
              <span>{clinic.phone}</span>
            </li>
            <li className="flex gap-2">
              <MailIcon className="shrink-0" width={18} height={18} />
              <span className="break-all">{clinic.email}</span>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="font-semibold text-white">Opening hours</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {clinic.hours.map((h) => (
              <li key={h.days} className="flex justify-between gap-4">
                <span>{h.days}</span>
                <span className="text-right">{h.time}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-semibold text-white">Explore</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {clinic.nav.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="hover:text-white">
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              <Link href={clinic.adminLoginHref} className="hover:text-white">
                Admin Login
              </Link>
            </li>
          </ul>
          <p className="mt-4 text-xs text-white/60">
            {treatments.length} treatments available to book online.
          </p>
        </div>
      </div>

      <div className="border-t border-white/10 px-5 py-5 text-center text-xs text-white/60">
        © {clinic.copyrightYear} {clinic.name}. Demo website. All clinic details, phone numbers and      </div>
    </footer>
  );
}