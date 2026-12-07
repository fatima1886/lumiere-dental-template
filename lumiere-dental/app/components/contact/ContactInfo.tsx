import type { ReactNode } from "react";
import { clinic, formatAddress } from "@/config/clinic";
import { ClockIcon, MailIcon, PhoneIcon, PinIcon } from "../ui/Icons";

export function ContactInfo() {
  // tel: links need digits only, so we strip spaces and brackets.
  const phoneHref = `tel:${clinic.phone.replace(/[^\d+]/g, "")}`;

  return (
    <ul className="space-y-6">
      <InfoRow icon={<PhoneIcon />} title="Phone">
        <a href={phoneHref} className="hover:text-brand-700 hover:underline">
          {clinic.phone}
        </a>
      </InfoRow>

      <InfoRow icon={<MailIcon />} title="Email">
        <a href={`mailto:${clinic.email}`} className="break-all hover:text-brand-700 hover:underline">
          {clinic.email}
        </a>
      </InfoRow>

      <InfoRow icon={<PinIcon />} title="Address">
        {formatAddress()}
      </InfoRow>

      <InfoRow icon={<ClockIcon />} title="Opening hours">
        <ul className="space-y-1">
          {clinic.hours.map((h) => (
            <li key={h.days} className="flex justify-between gap-6">
              <span>{h.days}</span>
              <span className="text-right">{h.time}</span>
            </li>
          ))}
        </ul>
      </InfoRow>
    </ul>
  );
}

function InfoRow({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold">{title}</h3>
        <div className="mt-1 text-sm text-muted">{children}</div>
      </div>
    </li>
  );
}