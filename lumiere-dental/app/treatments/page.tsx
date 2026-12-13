import type { Metadata } from "next";
import { getPublishedTreatments } from "../lib/publicTreatments";
import { PageHeader } from "../components/ui/PageHeader";
import { TreatmentCard } from "../components/sections/TreatmentCard";
import { AppointmentCta } from "../components/sections/AppointmentCta";

export const metadata: Metadata = {
  title: "Treatments | LUMIÈRE Dental",
  description: "Explore our dental treatments and book online.",
};

export default async function TreatmentsPage() {
  const treatments = await getPublishedTreatments();

  return (
    <>
      <PageHeader
        eyebrow="Treatments"
        title="Dental care for every smile"
        description="Explore what we offer. Open a treatment to learn more, or book straight away. We will remember your choice in the booking steps."
      />

      <section className="mx-auto max-w-6xl px-5 py-16 md:py-20">
        {treatments.length === 0 ? (
          <p className="text-center text-muted">
            Our treatments are being updated. Please check back soon or contact us to book.
          </p>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {treatments.map((t) => (
              <TreatmentCard key={t.id} treatment={t} />
            ))}
          </ul>
        )}
      </section>

      <AppointmentCta />
    </>
  );
}