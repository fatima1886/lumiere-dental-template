import { testimonials } from "@/data/content";

export function Testimonials() {
  return (
    <section className="bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-16 md:py-24">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">Patient stories</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">What patients could say</h2>
          <p className="mt-4 text-sm text-muted">
            These are fictional demo testimonials written for this template. They are not real patient
            reviews.
          </p>
        </div>

        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <li key={t.name} className="flex flex-col rounded-2xl bg-white p-6">
              <blockquote className="flex-1 text-ink">“{t.quote}”</blockquote>
              <p className="mt-5 text-sm font-semibold">{t.name}</p>
              <p className="text-sm text-muted">{t.treatment} · Demo testimonial</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}