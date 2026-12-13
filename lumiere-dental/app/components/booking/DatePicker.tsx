// "use client";

// import { useState } from "react";
// import { useApi } from "../../lib/useApi";
// import { ChevronLeftIcon, ChevronRightIcon } from "../ui/Icons";

// const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

// type DatesResponse = {
//   timezone: string;
//   today: string; // clinic's "today", YYYY-MM-DD
//   windowEnd: string; // last bookable day, YYYY-MM-DD
//   dates: string[]; // days of this month that have at least one free time
// };

// type Props = {
//   treatmentSlug: string;
//   selected: string | null; // "YYYY-MM-DD"
//   onSelect: (dateKey: string) => void;
// };

// const pad = (n: number) => String(n).padStart(2, "0");

// export function DatePicker({ treatmentSlug, selected, onSelect }: Props) {
//   const [view, setView] = useState(() => {
//     const base = selected ? new Date(`${selected}T12:00:00`) : new Date();
//     return { year: base.getFullYear(), month: base.getMonth() };
//   });
//   const [attempt, setAttempt] = useState(0);

//   const monthKey = `${view.year}-${pad(view.month + 1)}`;

//   // Real availability for this month, from our server.
//   const { data, error, loading } = useApi<DatesResponse>(
//     `/api/booking/dates?treatment=${encodeURIComponent(treatmentSlug)}&month=${monthKey}`,
//     attempt,
//   );

//   const available = new Set(data?.dates ?? []);
//   const canGoBack = data ? monthKey > data.today.slice(0, 7) : false;
//   const canGoForward = data ? monthKey < data.windowEnd.slice(0, 7) : false;

//   function goToMonth(offset: number) {
//     const next = new Date(view.year, view.month + offset, 1);
//     setView({ year: next.getFullYear(), month: next.getMonth() });
//   }

//   const firstWeekday = new Date(view.year, view.month, 1).getDay();
//   const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
//   const monthLabel = new Date(view.year, view.month, 1).toLocaleDateString("en-US", {
//     month: "long",
//     year: "numeric",
//   });

//   return (
//     <div>
//       <div className="mb-3 flex items-center justify-between">
//         <button
//           type="button"
//           onClick={() => goToMonth(-1)}
//           disabled={!canGoBack}
//           aria-label="Previous month"
//           className="rounded-full p-2 text-ink hover:bg-surface disabled:cursor-not-allowed disabled:opacity-30"
//         >
//           <ChevronLeftIcon />
//         </button>
//         <p className="font-semibold" aria-live="polite">
//           {monthLabel}
//         </p>
//         <button
//           type="button"
//           onClick={() => goToMonth(1)}
//           disabled={!canGoForward}
//           aria-label="Next month"
//           className="rounded-full p-2 text-ink hover:bg-surface disabled:cursor-not-allowed disabled:opacity-30"
//         >
//           <ChevronRightIcon />
//         </button>
//       </div>

//       <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted">
//         {WEEKDAYS.map((d) => (
//           <div key={d} className="py-1">
//             {d}
//           </div>
//         ))}
//       </div>

//       <div className="mt-1 grid grid-cols-7 gap-1" aria-busy={loading}>
//         {Array.from({ length: firstWeekday }, (_, i) => (
//           <div key={`empty-${i}`} />
//         ))}

//         {Array.from({ length: daysInMonth }, (_, i) => {
//           const day = i + 1;
//           const key = `${monthKey}-${pad(day)}`;
//           const isAvailable = available.has(key);
//           const isSelected = key === selected;
//           const label = new Date(view.year, view.month, day).toLocaleDateString("en-US", {
//             weekday: "long",
//             month: "long",
//             day: "numeric",
//           });
//           return (
//             <button
//               key={key}
//               type="button"
//               disabled={!isAvailable}
//               onClick={() => onSelect(key)}
//               aria-pressed={isSelected}
//               aria-label={isAvailable ? label : `${label}, not available`}
//               className={[
//                 "aspect-square rounded-lg text-sm transition-colors",
//                 isSelected
//                   ? "bg-brand-600 font-semibold text-white"
//                   : isAvailable
//                     ? "bg-brand-50 font-medium text-brand-700 hover:bg-brand-100"
//                     : "cursor-not-allowed text-muted/40",
//               ].join(" ")}
//             >
//               {day}
//             </button>
//           );
//         })}
//       </div>

//       <div className="mt-3 text-xs text-muted" aria-live="polite">
//         {loading && <p>Checking availability...</p>}
//         {error && (
//           <p className="text-red-600">
//             We could not load availability.{" "}
//             <button
//               type="button"
//               onClick={() => setAttempt((n) => n + 1)}
//               className="font-semibold underline"
//             >
//               Try again
//             </button>
//           </p>
//         )}
//         {data && <p>Highlighted dates have openings. Greyed-out dates are unavailable.</p>}
//       </div>
//     </div>
//   );
// }






"use client";

import { useState } from "react";
import { useApi } from "../../lib/useApi";
import { ChevronLeftIcon, ChevronRightIcon } from "../ui/Icons";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

type DatesResponse = {
  timezone: string;
  today: string;
  windowEnd: string;
  dates: string[];
};

type Props = {
  treatmentSlug: string;
  dentistId: string | null;
  selected: string | null;
  onSelect: (dateKey: string) => void;
};

const pad = (n: number) => String(n).padStart(2, "0");

export function DatePicker({
  treatmentSlug,
  dentistId,
  selected,
  onSelect,
}: Props) {
  const [view, setView] = useState(() => {
    const base = selected ? new Date(`${selected}T12:00:00`) : new Date();
    return { year: base.getFullYear(), month: base.getMonth() };
  });

  const [attempt, setAttempt] = useState(0);

  const monthKey = `${view.year}-${pad(view.month + 1)}`;

  const dentistQuery = dentistId
    ? `&dentist=${encodeURIComponent(dentistId)}`
    : "";

  const { data, error, loading } = useApi<DatesResponse>(
    `/api/booking/dates?treatment=${encodeURIComponent(treatmentSlug)}&month=${monthKey}${dentistQuery}`,
    attempt,
  );

  const available = new Set(data?.dates ?? []);
  const canGoBack = data ? monthKey > data.today.slice(0, 7) : false;
  const canGoForward = data ? monthKey < data.windowEnd.slice(0, 7) : false;

  function goToMonth(offset: number) {
    const next = new Date(view.year, view.month + offset, 1);
    setView({ year: next.getFullYear(), month: next.getMonth() });
  }

  const firstWeekday = new Date(view.year, view.month, 1).getDay();
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();

  const monthLabel = new Date(view.year, view.month, 1).toLocaleDateString(
    "en-US",
    {
      month: "long",
      year: "numeric",
    },
  );

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => goToMonth(-1)}
          disabled={!canGoBack}
          aria-label="Previous month"
          className="rounded-full p-2 text-ink hover:bg-surface disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronLeftIcon />
        </button>

        <p className="font-semibold" aria-live="polite">
          {monthLabel}
        </p>

        <button
          type="button"
          onClick={() => goToMonth(1)}
          disabled={!canGoForward}
          aria-label="Next month"
          className="rounded-full p-2 text-ink hover:bg-surface disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronRightIcon />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted">
        {WEEKDAYS.map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1" aria-busy={loading}>
        {Array.from({ length: firstWeekday }, (_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const key = `${monthKey}-${pad(day)}`;
          const isAvailable = available.has(key);
          const isSelected = key === selected;

          const label = new Date(
            view.year,
            view.month,
            day,
          ).toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          });

          return (
            <button
              key={key}
              type="button"
              disabled={!isAvailable}
              onClick={() => onSelect(key)}
              aria-pressed={isSelected}
              aria-label={
                isAvailable ? label : `${label}, not available`
              }
              className={[
                "aspect-square rounded-lg text-sm transition-colors",
                isSelected
                  ? "bg-brand-600 font-semibold text-white"
                  : isAvailable
                    ? "bg-brand-50 font-medium text-brand-700 hover:bg-brand-100"
                    : "cursor-not-allowed text-muted/40",
              ].join(" ")}
            >
              {day}
            </button>
          );
        })}
      </div>

      <div className="mt-3 text-xs text-muted" aria-live="polite">
        {loading && <p>Checking availability...</p>}

        {error && (
          <p className="text-red-600">
            We could not load availability.{" "}
            <button
              type="button"
              onClick={() => setAttempt((n) => n + 1)}
              className="font-semibold underline"
            >
              Try again
            </button>
          </p>
        )}

        {data && (
          <p>
            Highlighted dates have openings. Greyed-out dates are unavailable.
          </p>
        )}
      </div>
    </div>
  );
}
