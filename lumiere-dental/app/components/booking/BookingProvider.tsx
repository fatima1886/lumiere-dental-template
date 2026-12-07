"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { BookingWizard } from "./BookingWizard";

/**
 * React Context lets any component call openBooking() without passing props
 * through every level. The wizard itself is rendered here, once, for the
 * whole site — so every "Book" button opens the SAME wizard.
 */
type BookingContextValue = {
  openBooking: (treatmentId?: string) => void;
};

const BookingContext = createContext<BookingContextValue | null>(null);

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error("useBooking must be used inside <BookingProvider>");
  return ctx;
}

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [initialTreatmentId, setInitialTreatmentId] = useState<string | undefined>();
  // Changing this number remounts the wizard, which resets all its answers.
  const [session, setSession] = useState(0);

  const openBooking = useCallback((treatmentId?: string) => {
    setInitialTreatmentId(treatmentId);
    setSession((n) => n + 1);
    setIsOpen(true);
  }, []);

  const value = useMemo(() => ({ openBooking }), [openBooking]);

  return (
    <BookingContext.Provider value={value}>
      {children}
      {isOpen && (
        <BookingWizard
          key={session}
          initialTreatmentId={initialTreatmentId}
          onClose={() => setIsOpen(false)}
        />
      )}
    </BookingContext.Provider>
  );
}