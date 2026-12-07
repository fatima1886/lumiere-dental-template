"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { ToothIcon } from "./Icons";

/**
 * A normal Next.js <Image> that shows a soft placeholder if the photo file
 * is missing. This keeps the page looking tidy while you add your own photos
 * to /public/images.
 */
export function SafeImage({ alt, className = "", ...props }: ImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex h-full w-full items-center justify-center bg-brand-50 text-brand-500 ${className}`}
      >
        <ToothIcon width={40} height={40} />
      </div>
    );
  }

  return <Image alt={alt} className={className} onError={() => setFailed(true)} {...props} />;
}