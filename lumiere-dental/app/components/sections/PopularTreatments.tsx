// import { testimonials } from "@/data/content";
// import { BookButton } from "../booking/BookButton";
// import { SafeImage } from "../ui/SafeImage";
// import { ArrowRightIcon } from "../ui/Icons";

// export function PopularTreatments() {
//   return (
//     <section id="treatments" className="mx-auto max-w-6xl px-5 py-16 md:py-24">
//       <div className="max-w-2xl">
//         <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">Treatments</p>
//         <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Popular treatments</h2>
//         <p className="mt-4 text-muted">
//           Choose a treatment to start booking. We will remember your choice in the next step.
//         </p>
//       </div>

//       <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
//         {testimonials.map((t) => (
//           // "relative" + the stretched button below make the WHOLE card clickable
//           <li
//             key={t.treatment}
//             className="group relative overflow-hidden rounded-2xl border border-line bg-white transition-shadow hover:shadow-lg"
//           >
//             <div aria-hidden="true" className="aspect-[3/2] bg-gradient-to-br from-brand-50 to-brand-100" />
//             <div className="p-5">
//               <h3 className="text-lg font-semibold">{t.name}</h3>
//               <p className="mt-2 text-sm text-muted">{t.quote}</p>
//               <BookButton
//                 treatmentId={t.treatment}
//                 className="mt-4 inline-flex items-center gap-2 font-semibold text-brand-700 after:absolute after:inset-0 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-500"
//               >
//                 Book Now
//                 <ArrowRightIcon width={18} height={18} className="transition-transform group-hover:translate-x-1" />
//               </BookButton>
//             </div>
//           </li>
//         ))}
//       </ul>
//     </section>
//   );
// }






import { treatments } from "@/data/treatment";
import { BookButton } from "../booking/BookButton";
import { SafeImage } from "../ui/SafeImage";
import { ArrowRightIcon } from "../ui/Icons";

export function PopularTreatments() {
  return (
    <section id="treatments" className="mx-auto max-w-6xl px-5 py-16 md:py-24">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">Treatments</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Popular treatments</h2>
        <p className="mt-4 text-muted">
          Choose a treatment to start booking. We will remember your choice in the next step.
        </p>
      </div>

      <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {treatments.map((t) => (
          // "relative" + the stretched button below make the WHOLE card clickable
          <li
            key={t.id}
            className="group relative overflow-hidden rounded-2xl border border-line bg-white transition-shadow hover:shadow-lg"
          >
            <div className="relative aspect-[3/2] overflow-hidden bg-brand-50">
              <SafeImage
                src={t.image}
                alt={t.name}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="p-5">
              <h3 className="text-lg font-semibold">{t.name}</h3>
              <p className="mt-2 text-sm text-muted">{t.description}</p>
              <BookButton
                treatmentId={t.id}
                className="mt-4 inline-flex items-center gap-2 font-semibold text-brand-700 after:absolute after:inset-0 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-500"
              >
                Book Now
                <ArrowRightIcon width={18} height={18} className="transition-transform group-hover:translate-x-1" />
              </BookButton>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}