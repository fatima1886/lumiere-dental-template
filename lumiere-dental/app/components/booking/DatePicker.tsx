"use client";

import { useMemo, useState } from "react";
import { fromDateKey, getBookingRange, isDateAvailable, toDateKey } from "@/data/availability";
import { ChevronLeftIcon, ChevronRightIcon } from "../ui/Icons";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

type Props = {
  selected: string | null; // "YYYY-MM-DD"
  onSelect: (dateKey: string) => void;
};

export function DatePicker({ selected, onSelect }: Props) {
  const { start, end } = useMemo(() => getBookingRange(), []);
  const [view, setView] = useState(() => {
    const base = selected ? fromDateKey(selected) : start;
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });

  const canGoBack = view > new Date(start.getFullYear(), start.getMonth(), 1);
  const canGoForward = new Date(view.getFullYear(), view.getMonth() + 1, 1) <= end;

  const firstWeekday = view.getDay();
  const daysInMonth = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(view.getFullYear(), view.getMonth(), i + 1)),
  ];

  const monthLabel = view.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))}
          disabled={!canGoBack}
          aria-label="Previous month"
          className="rounded-full p-2 text-ink hover:bg-surface disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronLeftIcon />
        </button>
        <p className="font-semibold" aria-live="polite">{monthLabel}</p>
        <button
          type="button"
          onClick={() => setView(new Date(view.getFullYear(), view.getMonth() + 1, 1))}
          disabled={!canGoForward}
          aria-label="Next month"
          className="rounded-full p-2 text-ink hover:bg-surface disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronRightIcon />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted">
        {WEEKDAYS.map((d) => (
          <div key={d} className="py-1">{d}</div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((date, i) => {
          if (!date) return <div key={`empty-${i}`} />;
          const key = toDateKey(date);
          const inRange = date >= start && date <= end;
          const available = inRange && isDateAvailable(key);
          const isSelected = key === selected;
          const label = date.toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          });
          return (
            <button
              key={key}
              type="button"
              disabled={!available}
              onClick={() => onSelect(key)}
              aria-pressed={isSelected}
              aria-label={available ? label : `${label}, not available`}
              className={[
                "aspect-square rounded-lg text-sm transition-colors",
                isSelected
                  ? "bg-brand-600 font-semibold text-white"
                  : available
                    ? "bg-brand-50 font-medium text-brand-700 hover:bg-brand-100"
                    : "cursor-not-allowed text-muted/40",
              ].join(" ")}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>

      <p className="mt-3 text-xs text-muted">
        Highlighted dates have sample openings. Greyed-out dates are unavailable.
      </p>
    </div>
  );
}