/**
 * SAMPLE AVAILABILITY — DEMONSTRATION DATA ONLY.
 * ----------------------------------------------------------------------
 * These functions invent "available" and "booked" times so we can build the
 * booking interface. They are NOT real availability. In a later task they
 * will be replaced by real data from the database.
 *
 * We use a small hash instead of Math.random() so the same date always
 * shows the same slots (random values would change on every render).
 */

export type Slot = { time: string; available: boolean };

export const BOOKING_WINDOW_DAYS = 60;

export function toDateKey(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function fromDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** First bookable day is tomorrow; last is BOOKING_WINDOW_DAYS later. */
export function getBookingRange(today = new Date()) {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + BOOKING_WINDOW_DAYS - 1);
  return { start, end };
}

function hash(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h;
}

function formatMinutes(total: number): string {
  const h24 = Math.floor(total / 60);
  const min = total % 60;
  const suffix = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(min).padStart(2, "0")} ${suffix}`;
}

function slotMinutesForDay(weekday: number): number[] {
  if (weekday === 0) return []; // Sunday closed
  const times: number[] = [];
  const lastStart = weekday === 6 ? 12 * 60 : 16 * 60 + 30; // Saturday is shorter
  for (let t = 9 * 60; t <= lastStart; t += 30) {
    if (weekday !== 6 && t >= 12 * 60 && t < 13 * 60) continue; // lunch break
    times.push(t);
  }
  return times;
}

export function getSlots(dateKey: string): Slot[] {
  const weekday = fromDateKey(dateKey).getDay();
  return slotMinutesForDay(weekday).map((t) => {
    const time = formatMinutes(t);
    // About 1 in 3 slots is shown as "booked". A few days are fully booked.
    const dayFull = hash(dateKey) % 11 === 0;
    const available = !dayFull && hash(`${dateKey}-${time}`) % 100 >= 35;
    return { time, available };
  });
}

export function isDateAvailable(dateKey: string): boolean {
  return getSlots(dateKey).some((s) => s.available);
}