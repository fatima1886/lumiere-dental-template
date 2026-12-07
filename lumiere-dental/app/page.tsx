import { Hero } from "./components/sections/Hero";
import { PopularTreatments } from "./components/sections/PopularTreatments";
import { WhyChooseUs } from "./components/sections/WhyChooseUs";
import { AboutPreview } from "./components/sections/AboutPreview";
import { Testimonials } from "./components/sections/Testimonials";
import { AppointmentCta } from "./components/sections/AppointmentCta";

export default function HomePage() {
  return (
    <>
      <Hero />
      <PopularTreatments />
      <WhyChooseUs />
      <AboutPreview />
      <Testimonials />
      <AppointmentCta />
    </>
  );
} 