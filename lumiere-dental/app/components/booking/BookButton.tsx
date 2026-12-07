"use client";

import { useBooking } from "./BookingProvider";

type Props = {
  treatmentId?: string;
  className?: string;
  children: React.ReactNode;
};

/** A button that opens the booking wizard, optionally with a treatment preselected. */
export function BookButton({ treatmentId, className = "", children }: Props) {
  const { openBooking } = useBooking();
  return (
    <button type="button" onClick={() => openBooking(treatmentId)} className={className}>
      {children}
    </button>
  );
}