import { clinic } from "@/config/clinic";
import { BookButton } from "../booking/BookButton";
import { SafeImage } from "../ui/SafeImage";

export function Hero() {
  return (
    <section id="home" className="bg-surface">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 md:grid-cols-2 md:py-20">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">{clinic.name}</p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Your Smile Deserves the Best Care.
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted">
            Welcome to a friendly, modern dental practice where every visit is comfortable, every
            option is explained clearly and your smile always comes first.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <BookButton className="rounded-full bg-brand-600 px-7 py-3.5 font-semibold text-white transition-colors hover:bg-brand-700">
              Book Appointment
            </BookButton>
            <a
              href="#treatments"
              className="rounded-full border border-line bg-white px-7 py-3.5 text-center font-semibold transition-colors hover:border-brand-500 hover:text-brand-700"
            >
              Explore Treatments
            </a>
          </div>
        </div>

        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-brand-50 md:aspect-[4/5]">
          <SafeImage
            src={clinic.images.hero}
            alt="A smiling patient at a dental clinic"
            fill
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}