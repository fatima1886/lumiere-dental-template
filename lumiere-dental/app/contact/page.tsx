import type { Metadata } from "next";
import { contactFaqs } from "../data/contactFaqs";
import { PageHeader } from "../components/ui/PageHeader";
import { FaqList } from "../components/ui/FaqList";
import { ContactInfo } from "../components/contact/ContactInfo";
import { InquiryForm } from "../components/contact/InquiryForm";
import { MapPlaceholder } from "../components/contact/MapPlaceholder";
import { AppointmentCta } from "../components/sections/AppointmentCta";

export const metadata: Metadata = {
  title: "Contact Us | LUMIÈRE Dental",
  description: "Get in touch with our clinic. Find our contact details, opening hours and send us a question.",
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact us"
        title="We're Here to Help."
        description="Have a question about a treatment, our opening hours or what to expect? Get in touch and our friendly team will be glad to help."
      />

      <section className="mx-auto max-w-6xl px-5 py-16 md:py-20">
        <div className="grid gap-12 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-semibold">Contact details</h2>
            <div className="mt-6">
              <ContactInfo />
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
              <h2 className="text-2xl font-semibold">Send us a message</h2>
              <p className="mt-2 mb-6 text-sm text-muted">
                Fields marked with * are required.
              </p>
              <InquiryForm />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-16 md:pb-20">
        <h2 className="mb-6 text-2xl font-semibold">Find us</h2>
        <MapPlaceholder />
      </section>

      <section className="bg-surface">
        <div className="mx-auto max-w-3xl px-5 py-16 md:py-20">
          <h2 className="text-2xl font-semibold">Common questions</h2>
          <div className="mt-6">
            <FaqList faqs={contactFaqs} />
          </div>
        </div>
      </section>

      {/* Same call to action as the other pages. It opens the booking wizard. */}
      <AppointmentCta />
    </>
  );
}