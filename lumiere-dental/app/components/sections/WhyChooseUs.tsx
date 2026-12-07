import { whyChooseUs } from "@/data/content";
import { featureIcons } from "../ui/Icons";

export function WhyChooseUs() {
  return (
    <section className="bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-16 md:py-24">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">Why choose us</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Care that feels easy and personal
          </h2>
        </div>

        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {whyChooseUs.map((item) => {
            const Icon = featureIcons[item.icon];
            return (
              <li key={item.title} className="rounded-2xl bg-white p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                  <Icon width={22} height={22} />
                </span>
                <h3 className="mt-4 font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-muted">{item.text}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}