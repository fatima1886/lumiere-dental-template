import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTreatment, treatments } from "@/data/treatment";
import { BookButton } from "../../components/booking/BookButton";
import { PageHeader } from "../../components/ui/PageHeader";
import { FaqList } from "../../components/ui/FaqList";
import { CheckIcon } from "../../components/ui/Icons";

type Props = { params: Promise<{ slug: string }> };

// Tells Next.js which pages to build ahead of time: one for each treatment.
export function generateStaticParams() {
  return treatments.map((t) => ({ slug: t.id }));
}

// Sets the browser tab title and description for each treatment page.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const treatment = getTreatment(slug);
  if (!treatment) return { title: "Treatment not found" };
  return {
    title: `${treatment.name} | LUMIÈRE Dental`,
    description: treatment.description,
  };
}

export default async function TreatmentPage({ params }: Props) {
  // The [slug] folder name means this part of the web address is a variable.
  const { slug } = await params;
  const treatment = getTreatment(slug);
  if (!treatment) notFound(); // shows the 404 page for unknown addresses

  return (
    <>
      <PageHeader
        eyebrow="Treatment"
        title={treatment.name}
        description={treatment.description}
        image={treatment.image}
        imageAlt={treatment.name}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <BookButton
            treatmentId={treatment.id}
            className="rounded-full bg-brand-600 px-7 py-3.5 font-semibold text-white transition-colors hover:bg-brand-700"
          >
            Book This Treatment
          </BookButton>
          <span className="text-sm text-muted">Typical visit: about {treatment.duration}</span>
        </div>
      </PageHeader>

      <section className="mx-auto max-w-6xl px-5 py-16 md:py-20">
        <Link href="/treatments" className="text-sm font-medium text-brand-700 hover:underline">
          ← All treatments
        </Link>

        <div className="mt-8 grid gap-12 lg:grid-cols-3">
          <div className="space-y-12 lg:col-span-2">
            <div>
              <h2 className="text-2xl font-semibold">About this treatment</h2>
              <p className="mt-4 text-muted">{treatment.intro}</p>
              <p className="mt-4 rounded-xl bg-surface p-4 text-sm text-muted">
                This page gives general, educational information only. It is not medical advice, and no
                result can be promised. Your dentist will advise you based on your own situation.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-semibold">Why people consider it</h2>
              <ul className="mt-4 space-y-3">
                {treatment.reasons.map((reason) => (
                  <li key={reason} className="flex gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                      <CheckIcon width={14} height={14} />
                    </span>
                    <span className="text-muted">{reason}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-2xl font-semibold">What the procedure generally involves</h2>
              <ol className="mt-4 space-y-4">
                {treatment.procedure.map((step, index) => (
                  <li key={step} className="flex gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white">
                      {index + 1}
                    </span>
                    <span className="pt-1 text-muted">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-line p-6">
              <h2 className="text-lg font-semibold">Possible benefits</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted">
                {treatment.benefits.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-6">
              <h2 className="text-lg font-semibold">Things to consider</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted">
                {treatment.considerations.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      <section className="bg-surface">
        <div className="mx-auto max-w-3xl px-5 py-16 md:py-20">
          <h2 className="text-2xl font-semibold">Frequently asked questions</h2>
          <div className="mt-6">
            <FaqList faqs={treatment.faqs} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 md:py-20">
        <div className="rounded-3xl bg-brand-600 px-6 py-12 text-center text-white sm:px-12">
          <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight">
            Interested in {treatment.name}?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-white/85">
            Pick a time that suits you. It takes under a minute, and no account is needed.
          </p>
          <BookButton
            treatmentId={treatment.id}
            className="mt-7 rounded-full bg-white px-8 py-3.5 font-semibold text-brand-700 transition-colors hover:bg-brand-50"
          >
            Book This Treatment
          </BookButton>
        </div>
      </section>
    </>
  );
}