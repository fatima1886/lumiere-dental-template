import type { ReactNode } from "react";
import { SafeImage } from "./SafeImage";

type Props = {
  eyebrow?: string;
  title: string;
  description: string;
  image?: string;
  imageAlt?: string;
  children?: ReactNode; // buttons or extra content shown under the text
};

export function PageHeader({ eyebrow, title, description, image, imageAlt = "", children }: Props) {
  return (
    <section className="bg-surface">
      <div
        className={`mx-auto max-w-6xl px-5 py-14 md:py-20 ${
          image ? "grid items-center gap-10 md:grid-cols-2" : ""
        }`}
      >
        <div className={image ? "" : "max-w-3xl"}>
          {eyebrow && (
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">{eyebrow}</p>
          )}
          <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-5 max-w-xl text-lg text-muted">{description}</p>
          {children && <div className="mt-8">{children}</div>}
        </div>

        {image && (
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-brand-50">
            <SafeImage
              src={image}
              alt={imageAlt}
              fill
              priority
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        )}
      </div>
    </section>
  );
}