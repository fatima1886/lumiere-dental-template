import type { Metadata } from "next";
import { clinic } from "@/config/clinic";
import { aboutContent } from "../data/about";
import { team } from "@/data/team";
import { BookButton } from "../components/booking/BookButton";
import { PageHeader } from "../components/ui/PageHeader";
import { TeamCard } from "../components/sections/TeamCard";
import { WhyChooseUs } from "../components/sections/WhyChooseUs";
import { AppointmentCta } from "../components/sections/AppointmentCta";

export const metadata: Metadata = {
  title: "About Us | LUMIÈRE Dental",
  description: "Learn about our clinic, our values and our team.",
};

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About us"
        title={`Meet ${clinic.name}`}
        description={aboutContent.intro}
        image={clinic.images.about}
        imageAlt="The clinic's reception and treatment area"
      >
        <BookButton className="rounded-full bg-brand-600 px-7 py-3.5 font-semibold text-white transition-colors hover:bg-brand-700">
          Book Appointment
        </BookButton>
      </PageHeader>

      {/* Our story */}
      <section className="mx-auto max-w-3xl px-5 py-16 md:py-20">
        <h2 className="text-3xl font-semibold tracking-tight">Our story</h2>
        {aboutContent.story.map((paragraph) => (
          <p key={paragraph} className="mt-4 text-muted">
            {paragraph}
          </p>
        ))}
      </section>

      {/* Mission and values */}
      <section className="bg-surface">
        <div className="mx-auto max-w-6xl px-5 py-16 md:py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">Our mission</p>
            <p className="mt-3 text-2xl font-semibold leading-snug tracking-tight sm:text-3xl">
              {aboutContent.mission}
            </p>
          </div>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {aboutContent.values.map((value) => (
              <li key={value.title} className="rounded-2xl bg-white p-6">
                <h3 className="font-semibold">{value.title}</h3>
                <p className="mt-2 text-sm text-muted">{value.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Team */}
      <section className="mx-auto max-w-6xl px-5 py-16 md:py-24">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">Our team</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Meet our dental team</h2>
          <p className="mt-4 text-sm text-muted">
            These are fictional sample profiles for the demo. They are not real people or real
            qualifications.
          </p>
        </div>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {team.map((member) => (
            <TeamCard key={member.name} member={member} />
          ))}
        </ul>
      </section>

      {/* Reuses the same section as the homepage */}
      <WhyChooseUs />

      <AppointmentCta />
    </>
  );
}