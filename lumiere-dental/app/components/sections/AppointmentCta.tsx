import { clinic } from "@/config/clinic";

export function AppointmentCta() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16 md:py-24">
      <div className="rounded-3xl bg-brand-600 px-6 py-14 text-center text-white sm:px-12">
        <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
          Ready for a healthier, brighter smile?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-white/85">
          Book online in under a minute, no account needed. Prefer to talk? Call us on {clinic.phone}.
        </p>
        <a
          href="/booking"
          className="mt-8 inline-block rounded-full bg-white px-8 py-3.5 font-semibold text-brand-700 transition-colors hover:bg-brand-50"
        >
          Book Appointment
        </a>
      </div>
    </section>
  );
}
