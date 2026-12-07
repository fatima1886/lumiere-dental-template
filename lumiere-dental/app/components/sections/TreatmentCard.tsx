import Link from "next/link";
import type { Treatment } from "@/data/treatment";
import { BookButton } from "../booking/BookButton";
import { SafeImage } from "../ui/SafeImage";
import { ArrowRightIcon } from "../ui/Icons";

export function TreatmentCard({ treatment }: { treatment: Treatment }) {
  return (
    // "relative" + the stretched link make the WHOLE card clickable.
    // The Book Now button has "relative z-10" so it sits on top of that link.
    <li className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-shadow hover:shadow-lg">
      <div className="relative aspect-[3/2] overflow-hidden bg-brand-50">
        <SafeImage
          src={treatment.image}
          alt={treatment.name}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-semibold">{treatment.name}</h3>
        <p className="mt-2 flex-1 text-sm text-muted">{treatment.description}</p>

        <div className="mt-5 flex items-center justify-between gap-3">
          <Link
            href={`/treatments/${treatment.id}`}
            aria-label={`View details for ${treatment.name}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 after:absolute after:inset-0 after:content-['']"
          >
            View Details
            <ArrowRightIcon width={16} height={16} className="transition-transform group-hover:translate-x-1" />
          </Link>

          <BookButton
            treatmentId={treatment.id}
            className="relative z-10 rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
          >
            Book Now
          </BookButton>
        </div>
      </div>
    </li>
  );
}