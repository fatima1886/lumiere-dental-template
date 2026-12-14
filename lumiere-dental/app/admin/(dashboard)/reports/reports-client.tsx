
// "use client";

// import Link from "next/link";
// import {
//   CalendarDays,
//   Users,
//   MessageSquare,
//   ClipboardList,
//   TrendingUp,
// } from "lucide-react";
// import { PageHeader, Card } from "../../components/ui";

// type CountItem = {
//   status: string;
//   label: string;
//   count: number | null;
// };

// type TrendItem = {
//   date: string;
//   count: number | null;
// };

// type TreatmentItem = {
//   name: string;
//   count: number | null;
// };

// export default function ReportsClient({
//   timezone,
//   startDate,
//   endDate,
//   appointmentTotal,
//   appointmentStatuses,
//   patientCount,
//   inquiryTotal,
//   inquiryStatuses,
//   popularTreatments,
//   dailyTrend,
// }: {
//   timezone: string;
//   startDate: string;
//   endDate: string;
//   appointmentTotal: number | null;
//   appointmentStatuses: CountItem[];
//   patientCount: number | null;
//   inquiryTotal: number | null;
//   inquiryStatuses: CountItem[];
//   popularTreatments: TreatmentItem[];
//   dailyTrend: TrendItem[];
// }) {
//   const completed =
//     appointmentStatuses.find((item) => item.status === "completed")?.count ?? null;

//   const cancelled =
//     appointmentStatuses.find((item) => item.status === "cancelled")?.count ?? null;

//   const noShow =
//     appointmentStatuses.find((item) => item.status === "no_show")?.count ?? null;

//   const converted =
//     inquiryStatuses.find((item) => item.status === "converted")?.count ?? null;

//   const unsuccessful =
//     cancelled === null || noShow === null
//       ? null
//       : cancelled + noShow;

//   const cancellationRate =
//     appointmentTotal === null || unsuccessful === null
//       ? null
//       : appointmentTotal === 0
//         ? 0
//         : Math.round((unsuccessful / appointmentTotal) * 100);

//   const conversionRate =
//     inquiryTotal === null || converted === null
//       ? null
//       : inquiryTotal === 0
//         ? 0
//         : Math.round((converted / inquiryTotal) * 100);

//   const maxDaily = Math.max(
//     1,
//     ...dailyTrend.map((item) => item.count ?? 0)
//   );

//   const maxTreatment = Math.max(
//     1,
//     ...popularTreatments.map((item) => item.count ?? 0)
//   );

//   function display(value: number | null) {
//     return value === null ? "—" : value.toLocaleString("en-US");
//   }

//   function formatDay(date: string) {
//     return new Intl.DateTimeFormat("en-US", {
//       timeZone: "UTC",
//       weekday: "short",
//       month: "short",
//       day: "numeric",
//     }).format(new Date(`${date}T12:00:00Z`));
//   }

//   function formatDate(date: string) {
//     return new Intl.DateTimeFormat("en-US", {
//       timeZone: "UTC",
//       month: "short",
//       day: "numeric",
//       year: "numeric",
//     }).format(new Date(`${date}T12:00:00Z`));
//   }

//   const summaryCards = [
//     {
//       label: "Total appointments",
//       value: appointmentTotal,
//       icon: CalendarDays,
//       tone: "bg-brand-50 text-brand-700",
//     },
//     {
//       label: "New patients",
//       value: patientCount,
//       icon: Users,
//       tone: "bg-emerald-50 text-emerald-700",
//     },
//     {
//       label: "Total inquiries",
//       value: inquiryTotal,
//       icon: MessageSquare,
//       tone: "bg-violet-50 text-violet-700",
//     },
//     {
//       label: "Completed appointments",
//       value: completed,
//       icon: ClipboardList,
//       tone: "bg-sky-50 text-sky-700",
//     },
//   ];

//   return (
//     <div>
//       <PageHeader
//         title="Reports & Analytics"
//         description="Understand your clinic's appointments, patients and inquiries."
//       />

//       {/* Date filters */}
//       <div className="mb-6 rounded-xl border border-line bg-white p-4">
//         <div className="flex flex-wrap items-center justify-between gap-3">
//           <div>
//             <p className="text-sm font-semibold text-ink">
//               Report period
//             </p>
//             <p className="mt-1 text-xs text-muted">
//               {formatDate(startDate)} – {formatDate(endDate)}
//             </p>
//           </div>

//           <div className="flex flex-wrap gap-2">
//             <Link
//               href="/admin/reports?range=7d"
//               className="rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink hover:bg-surface"
//             >
//               7 days
//             </Link>
//             <Link
//               href="/admin/reports?range=30d"
//               className="rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink hover:bg-surface"
//             >
//               30 days
//             </Link>
//             <Link
//               href="/admin/reports?range=90d"
//               className="rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink hover:bg-surface"
//             >
//               90 days
//             </Link>
//           </div>
//         </div>

//         <form
//           action="/admin/reports"
//           method="GET"
//           className="mt-4 flex flex-wrap items-end gap-3 border-t border-line pt-4"
//         >
//           <input type="hidden" name="range" value="custom" />

//           <label className="flex flex-col gap-1 text-xs font-medium text-muted">
//             Start date
//             <input
//               type="date"
//               name="start"
//               defaultValue={startDate}
//               required
//               className="rounded-lg border border-line px-3 py-2 text-sm text-ink"
//             />
//           </label>

//           <label className="flex flex-col gap-1 text-xs font-medium text-muted">
//             End date
//             <input
//               type="date"
//               name="end"
//               defaultValue={endDate}
//               required
//               className="rounded-lg border border-line px-3 py-2 text-sm text-ink"
//             />
//           </label>

//           <button
//             type="submit"
//             className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
//           >
//             Apply dates
//           </button>
//         </form>

//         <p className="mt-3 text-xs text-muted">
//           Dates and appointment times are calculated using the clinic timezone: {timezone}.
//         </p>
//       </div>

//       {/* Summary cards */}
//       <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
//         {summaryCards.map((item) => {
//           const Icon = item.icon;

//           return (
//             <div
//               key={item.label}
//               className="rounded-xl border border-line bg-white p-5"
//             >
//               <div className="flex items-center justify-between gap-3">
//                 <p className="text-sm text-muted">{item.label}</p>
//                 <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${item.tone}`}>
//                   <Icon className="h-5 w-5" />
//                 </span>
//               </div>
//               <p className="mt-3 text-3xl font-semibold tracking-tight text-ink">
//                 {display(item.value)}
//               </p>
//             </div>
//           );
//         })}
//       </div>

//       {/* Appointment status */}
//       <div className="mb-6 grid gap-5 xl:grid-cols-2">
//         <Card title="Appointment status">
//           <div className="space-y-5 p-5">
//             {appointmentStatuses.map((item) => {
//               const percentage =
//                 appointmentTotal && item.count !== null
//                   ? (item.count / appointmentTotal) * 100
//                   : 0;

//               return (
//                 <div key={item.status}>
//                   <div className="mb-2 flex items-center justify-between gap-3">
//                     <span className="text-sm font-medium text-ink">
//                       {item.label}
//                     </span>
//                     <span className="text-sm font-semibold text-ink">
//                       {display(item.count)}
//                     </span>
//                   </div>

//                   <div className="h-2 overflow-hidden rounded-full bg-surface">
//                     <div
//                       className="h-full rounded-full bg-brand-500 transition-all"
//                       style={{ width: `${percentage}%` }}
//                     />
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         </Card>

//         {/* Rates */}
//         <Card title="Clinic performance">
//           <div className="grid gap-4 p-5 sm:grid-cols-2">
//             <div className="rounded-xl bg-surface p-4">
//               <div className="flex items-center gap-2 text-muted">
//                 <TrendingUp className="h-4 w-4" />
//                 <p className="text-sm">Cancellation & no-show rate</p>
//               </div>
//               <p className="mt-3 text-3xl font-semibold text-ink">
//                 {cancellationRate === null
//                   ? "—"
//                   : `${cancellationRate}%`}
//               </p>
//               <p className="mt-1 text-xs text-muted">
//                 Cancelled and no-show appointments divided by all appointments.
//               </p>
//             </div>

//             <div className="rounded-xl bg-surface p-4">
//               <div className="flex items-center gap-2 text-muted">
//                 <TrendingUp className="h-4 w-4" />
//                 <p className="text-sm">Inquiry conversion rate</p>
//               </div>
//               <p className="mt-3 text-3xl font-semibold text-ink">
//                 {conversionRate === null
//                   ? "—"
//                   : `${conversionRate}%`}
//               </p>
//               <p className="mt-1 text-xs text-muted">
//                 Converted inquiries divided by all inquiries.
//               </p>
//             </div>
//           </div>

//           <div className="border-t border-line p-5">
//             <p className="mb-3 text-sm font-semibold text-ink">
//               Inquiry status
//             </p>

//             <div className="space-y-3">
//               {inquiryStatuses.map((item) => (
//                 <div
//                   key={item.status}
//                   className="flex items-center justify-between gap-3 text-sm"
//                 >
//                   <span className="text-muted">{item.label}</span>
//                   <span className="font-semibold text-ink">
//                     {display(item.count)}
//                   </span>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </Card>
//       </div>

//       {/* Daily trend */}
//       <div className="mb-6">
//         <Card title="Daily appointment trend">
//           <div className="p-5">
//             <p className="mb-5 text-xs text-muted">
//               Appointments created for each clinic-local calendar day, across the 14 days ending on the selected end date.
//             </p>

//             <div className="space-y-4">
//               {dailyTrend.map((item) => {
//                 const width =
//                   item.count === null
//                     ? 0
//                     : (item.count / maxDaily) * 100;

//                 return (
//                   <div
//                     key={item.date}
//                     className="grid grid-cols-[90px_1fr_35px] items-center gap-3"
//                   >
//                     <span className="text-xs text-muted">
//                       {formatDay(item.date)}
//                     </span>

//                     <div className="h-3 overflow-hidden rounded-full bg-surface">
//                       <div
//                         className="h-full rounded-full bg-brand-500"
//                         style={{ width: `${width}%` }}
//                       />
//                     </div>

//                     <span className="text-right text-xs font-semibold text-ink">
//                       {display(item.count)}
//                     </span>
//                   </div>
//                 );
//               })}
//             </div>
//           </div>
//         </Card>
//       </div>

//       {/* Popular treatments */}
//       <div className="mb-6">
//         <Card
//           title="Most booked treatments"
//           action={{
//             href: "/admin/treatments",
//             label: "Manage treatments",
//           }}
//         >
//           {popularTreatments.length === 0 ? (
//             <p className="p-5 text-sm text-muted">
//               No treatment records are available yet.
//             </p>
//           ) : (
//             <div className="space-y-5 p-5">
//               {popularTreatments.map((item) => (
//                 <div key={item.name}>
//                   <div className="mb-2 flex items-center justify-between gap-3">
//                     <span className="text-sm font-medium text-ink">
//                       {item.name}
//                     </span>
//                     <span className="text-sm font-semibold text-ink">
//                       {display(item.count)} bookings
//                     </span>
//                   </div>

//                   <div className="h-2 overflow-hidden rounded-full bg-surface">
//                     <div
//                       className="h-full rounded-full bg-emerald-500"
//                       style={{
//                         width: `${
//                           item.count === null
//                             ? 0
//                             : (item.count / maxTreatment) * 100
//                         }%`,
//                       }}
//                     />
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}
//         </Card>
//       </div>

//       <div className="rounded-xl border border-line bg-white p-4">
//         <p className="text-sm font-semibold text-ink">
//           About these reports
//         </p>
//         <p className="mt-1 text-xs leading-5 text-muted">
//           Appointment statistics are based on appointment start dates.
//           Patient statistics count patient records created during the selected
//           period. Inquiry statistics use inquiry creation dates. These figures
//           reflect the records currently stored in your clinic database.
//         </p>
//       </div>
//     </div>
//   );
// }










"use client";

import Link from "next/link";
import {
  CalendarDays,
  Users,
  MessageSquare,
  ClipboardList,
  TrendingUp,
} from "lucide-react";
import { PageHeader, Card } from "../../components/ui";

type CountItem = {
  status: string;
  label: string;
  count: number | null;
};

type TrendItem = {
  date: string;
  count: number | null;
};

type TreatmentItem = {
  name: string;
  count: number | null;
};

export default function ReportsClient({
  timezone,
  startDate,
  endDate,
  appointmentTotal,
  appointmentStatuses,
  patientCount,
  inquiryTotal,
  inquiryStatuses,
  popularTreatments,
  dailyTrend,
}: {
  timezone: string;
  startDate: string;
  endDate: string;
  appointmentTotal: number | null;
  appointmentStatuses: CountItem[];
  patientCount: number | null;
  inquiryTotal: number | null;
  inquiryStatuses: CountItem[];
  popularTreatments: TreatmentItem[];
  dailyTrend: TrendItem[];
}) {
  const completed =
    appointmentStatuses.find((item) => item.status === "completed")?.count ?? null;

  const cancelled =
    appointmentStatuses.find((item) => item.status === "cancelled")?.count ?? null;

  const noShow =
    appointmentStatuses.find((item) => item.status === "no_show")?.count ?? null;

  const converted =
    inquiryStatuses.find((item) => item.status === "converted")?.count ?? null;

  const unsuccessful =
    cancelled === null || noShow === null
      ? null
      : cancelled + noShow;

  const cancellationRate =
    appointmentTotal === null || unsuccessful === null
      ? null
      : appointmentTotal === 0
        ? 0
        : Math.round((unsuccessful / appointmentTotal) * 100);

  const conversionRate =
    inquiryTotal === null || converted === null
      ? null
      : inquiryTotal === 0
        ? 0
        : Math.round((converted / inquiryTotal) * 100);

  const maxDaily = Math.max(
    1,
    ...dailyTrend.map((item) => item.count ?? 0)
  );

  const maxTreatment = Math.max(
    1,
    ...popularTreatments.map((item) => item.count ?? 0)
  );

  function display(value: number | null) {
    return value === null ? "—" : value.toLocaleString("en-US");
  }

  function formatDay(date: string) {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      weekday: "short",
      month: "short",
      day: "numeric",
    }).format(new Date(`${date}T12:00:00Z`));
  }

  function formatDate(date: string) {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(`${date}T12:00:00Z`));
  }

  const summaryCards = [
    {
      label: "Appointments in period",
      value: appointmentTotal,
      icon: CalendarDays,
      tone: "bg-brand-50 text-brand-700",
    },
    {
      label: "New patients",
      value: patientCount,
      icon: Users,
      tone: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Total inquiries",
      value: inquiryTotal,
      icon: MessageSquare,
      tone: "bg-violet-50 text-violet-700",
    },
    {
      label: "Completed appointments",
      value: completed,
      icon: ClipboardList,
      tone: "bg-sky-50 text-sky-700",
    },
  ];

  return (
    <div>
      <PageHeader
        title="Reports & Analytics"
        description="Understand your clinic's appointments, patients and inquiries."
      />

      {/* Date filters */}
      <div className="mb-6 rounded-xl border border-line bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-ink">
              Report period
            </p>
            <p className="mt-1 text-xs text-muted">
              {formatDate(startDate)} – {formatDate(endDate)}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/reports?range=7d"
              className="rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink hover:bg-surface"
            >
              7 days
            </Link>
            <Link
              href="/admin/reports?range=30d"
              className="rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink hover:bg-surface"
            >
              30 days
            </Link>
            <Link
              href="/admin/reports?range=90d"
              className="rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink hover:bg-surface"
            >
              90 days
            </Link>
            <Link
              href="/admin/reports?range=next30"
              className="rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink hover:bg-surface"
            >
              Next 30 days
            </Link>
          </div>
        </div>

        <form
          action="/admin/reports"
          method="GET"
          className="mt-4 flex flex-wrap items-end gap-3 border-t border-line pt-4"
        >
          <input type="hidden" name="range" value="custom" />

          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            Start date
            <input
              type="date"
              name="start"
              defaultValue={startDate}
              required
              className="rounded-lg border border-line px-3 py-2 text-sm text-ink"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            End date
            <input
              type="date"
              name="end"
              defaultValue={endDate}
              required
              className="rounded-lg border border-line px-3 py-2 text-sm text-ink"
            />
          </label>

          <button
            type="submit"
            className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Apply dates
          </button>
        </form>

        <p className="mt-3 text-xs text-muted">
          Dates and appointment times are calculated using the clinic timezone: {timezone}.
        </p>
      </div>

      {/* Summary cards */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-line bg-white p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-muted">{item.label}</p>
                <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${item.tone}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-ink">
                {display(item.value)}
              </p>
            </div>
          );
        })}
      </div>

      {/* Appointment status */}
      <div className="mb-6 grid gap-5 xl:grid-cols-2">
        <Card title="Appointment status">
          <div className="space-y-5 p-5">
            {appointmentStatuses.map((item) => {
              const percentage =
                appointmentTotal && item.count !== null
                  ? (item.count / appointmentTotal) * 100
                  : 0;

              return (
                <div key={item.status}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-ink">
                      {item.label}
                    </span>
                    <span className="text-sm font-semibold text-ink">
                      {display(item.count)}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-surface">
                    <div
                      className="h-full rounded-full bg-brand-500 transition-all"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Rates */}
        <Card title="Clinic performance">
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <div className="rounded-xl bg-surface p-4">
              <div className="flex items-center gap-2 text-muted">
                <TrendingUp className="h-4 w-4" />
                <p className="text-sm">Cancellation & no-show rate</p>
              </div>
              <p className="mt-3 text-3xl font-semibold text-ink">
                {cancellationRate === null
                  ? "—"
                  : `${cancellationRate}%`}
              </p>
              <p className="mt-1 text-xs text-muted">
                Cancelled and no-show appointments divided by all appointments.
              </p>
            </div>

            <div className="rounded-xl bg-surface p-4">
              <div className="flex items-center gap-2 text-muted">
                <TrendingUp className="h-4 w-4" />
                <p className="text-sm">Inquiry conversion rate</p>
              </div>
              <p className="mt-3 text-3xl font-semibold text-ink">
                {conversionRate === null
                  ? "—"
                  : `${conversionRate}%`}
              </p>
              <p className="mt-1 text-xs text-muted">
                Converted inquiries divided by all inquiries.
              </p>
            </div>
          </div>

          <div className="border-t border-line p-5">
            <p className="mb-3 text-sm font-semibold text-ink">
              Inquiry status
            </p>

            <div className="space-y-3">
              {inquiryStatuses.map((item) => (
                <div
                  key={item.status}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <span className="text-muted">{item.label}</span>
                  <span className="font-semibold text-ink">
                    {display(item.count)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Daily trend */}
      <div className="mb-6">
        <Card title="Daily appointment trend">
          <div className="p-5">
            <p className="mb-5 text-xs text-muted">
              Appointments scheduled for each clinic-local calendar day, across the 14 days ending on the selected end date.
            </p>

            <div className="space-y-4">
              {dailyTrend.map((item) => {
                const width =
                  item.count === null
                    ? 0
                    : (item.count / maxDaily) * 100;

                return (
                  <div
                    key={item.date}
                    className="grid grid-cols-[90px_1fr_35px] items-center gap-3"
                  >
                    <span className="text-xs text-muted">
                      {formatDay(item.date)}
                    </span>

                    <div className="h-3 overflow-hidden rounded-full bg-surface">
                      <div
                        className="h-full rounded-full bg-brand-500"
                        style={{ width: `${width}%` }}
                      />
                    </div>

                    <span className="text-right text-xs font-semibold text-ink">
                      {display(item.count)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      </div>

      {/* Popular treatments */}
      <div className="mb-6">
        <Card
          title="Most booked treatments"
          action={{
            href: "/admin/treatments",
            label: "Manage treatments",
          }}
        >
          {popularTreatments.length === 0 ? (
            <p className="p-5 text-sm text-muted">
              No treatment records are available yet.
            </p>
          ) : (
            <div className="space-y-5 p-5">
              {popularTreatments.map((item) => (
                <div key={item.name}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-ink">
                      {item.name}
                    </span>
                    <span className="text-sm font-semibold text-ink">
                      {display(item.count)} bookings
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-surface">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{
                        width: `${
                          item.count === null
                            ? 0
                            : (item.count / maxTreatment) * 100
                        }%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="rounded-xl border border-line bg-white p-4">
        <p className="text-sm font-semibold text-ink">
          About these reports
        </p>
        <p className="mt-1 text-xs leading-5 text-muted">
          Appointment statistics are based on appointment start dates, so
          upcoming bookings count in the period they are scheduled for.
          Patient statistics count patient records created during the selected
          period. Inquiry statistics use inquiry creation dates. These figures
          reflect the records currently stored in your clinic database.
        </p>
      </div>
    </div>
  );
}