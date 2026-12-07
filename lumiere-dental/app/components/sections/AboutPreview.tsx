import { clinic } from "@/config/clinic";
import { aboutPreview } from "@/data/content";
import { SafeImage } from "../ui/SafeImage";
import { CheckIcon } from "../ui/Icons";

export function AboutPreview() {
  return (
    <section id="about" className="mx-auto max-w-6xl px-5 py-16 md:py-24">
      <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-brand-50">
          <SafeImage
            src={clinic.images.about}
            alt="The friendly team and treatment room at the clinic"
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">{aboutPreview.eyebrow}</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{aboutPreview.heading}</h2>
          {aboutPreview.paragraphs.map((p) => (
            <p key={p} className="mt-4 text-muted">
              {p}
            </p>
          ))}
          <ul className="mt-6 space-y-3">
            {aboutPreview.points.map((point) => (
              <li key={point} className="flex items-center gap-3 font-medium">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                  <CheckIcon width={14} height={14} />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}