
// "use client";

// import { useMemo, useState, useTransition } from "react";
// import {
//   CalendarDays,
//   Search,
// } from "lucide-react";

// import {
//   PageHeader,
//   Card,
//   AppointmentBadge,
//   EmptyState,
// } from "../../components/ui";

// import {
//   APPOINTMENT_STATUSES,
//   APPOINTMENT_STATUS_LABELS,
//   type AppointmentStatus,
// } from "../../../lib/statuses";

// import { setAppointmentStatus } from "./actions";

// type Patient = {
//   id: string;
//   full_name: string;
//   email: string;
//   phone: string | null;
// } | null;

// type Treatment = {
//   id: string;
//   name: string;
// } | null;

// type Dentist = {
//   id: string;
//   full_name: string;
// } | null;

// export type AppointmentRow = {
//   id: string;
//   starts_at: string;
//   ends_at: string;
//   status: AppointmentStatus;
//   patient: Patient;
//   treatment: Treatment;
//   dentist: Dentist;
// };

// export default function AppointmentsClient({
//   initialRows,
//   timezone,
// }: {
//   initialRows: AppointmentRow[];
//   timezone: string;
// }) {
//   const [rows, setRows] = useState(initialRows);
//   const [search, setSearch] = useState("");
//   const [statusFilter, setStatusFilter] = useState("all");
//   const [dentistFilter, setDentistFilter] = useState("all");
//   const [notice, setNotice] = useState("");
//   const [pending, startTransition] = useTransition();

//   const dentists = useMemo(() => {
//     const map = new Map<string, string>();

//     rows.forEach((row) => {
//       if (row.dentist) {
//         map.set(row.dentist.id, row.dentist.full_name);
//       }
//     });

//     return Array.from(map.entries()).map(([id, name]) => ({
//       id,
//       name,
//     }));
//   }, [rows]);

//   const visible = useMemo(() => {
//     const query = search.trim().toLowerCase();

//     return rows.filter((row) => {
//       const searchable = [
//         row.patient?.full_name,
//         row.patient?.email,
//         row.patient?.phone,
//         row.treatment?.name,
//         row.dentist?.full_name,
//       ];

//       const matchesSearch =
//         !query ||
//         searchable.some((value) =>
//           value?.toLowerCase().includes(query)
//         );

//       const matchesStatus =
//         statusFilter === "all" ||
//         row.status === statusFilter;

//       const matchesDentist =
//         dentistFilter === "all" ||
//         row.dentist?.id === dentistFilter;

//       return (
//         matchesSearch &&
//         matchesStatus &&
//         matchesDentist
//       );
//     });
//   }, [rows, search, statusFilter, dentistFilter]);

//   function updateStatus(
//     id: string,
//     status: AppointmentStatus
//   ) {
//     startTransition(async () => {
//       setNotice("");

//       const result = await setAppointmentStatus(id, status);

//       if (!result.ok) {
//         setNotice(result.message ?? "");
//         return;
//       }

//       setRows((previous) =>
//         previous.map((row) =>
//           row.id === id ? { ...row, status } : row
//         )
//       );

//       setNotice("Appointment status updated successfully.");
//     });
//   }

//   function formatDate(iso: string) {
//     return new Intl.DateTimeFormat("en-US", {
//       timeZone: timezone,
//       weekday: "short",
//       month: "short",
//       day: "numeric",
//       year: "numeric",
//     }).format(new Date(iso));
//   }

//   function formatTime(iso: string) {
//     return new Intl.DateTimeFormat("en-US", {
//       timeZone: timezone,
//       hour: "numeric",
//       minute: "2-digit",
//     }).format(new Date(iso));
//   }

//   const total = rows.length;
//   const pendingCount = rows.filter(
//     (row) => row.status === "pending"
//   ).length;
//   const confirmedCount = rows.filter(
//     (row) => row.status === "confirmed"
//   ).length;

//   return (
//     <>
//       <PageHeader
//         title="Appointments"
//         description="Review and manage patient bookings."
//       />

//       <div className="mb-5 grid gap-3 sm:grid-cols-3">
//         {[
//           ["Loaded appointments", total],
//           ["Pending", pendingCount],
//           ["Confirmed", confirmedCount],
//         ].map(([label, value]) => (
//           <div
//             key={label}
//             className="rounded-xl border border-line bg-white p-4"
//           >
//             <p className="text-sm text-muted">{label}</p>
//             <p className="mt-1 text-2xl font-semibold">
//               {value}
//             </p>
//           </div>
//         ))}
//       </div>

//       <Card title="Appointment records">
//         <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row">
//           <div className="relative flex-1">
//             <Search className="absolute left-3 top-3 h-4 w-4 text-muted" />

//             <input
//               value={search}
//               onChange={(event) =>
//                 setSearch(event.target.value)
//               }
//               placeholder="Search patient, treatment, email or dentist"
//               className="w-full rounded-lg border border-line py-2.5 pl-9 pr-3 text-sm outline-none focus:border-brand-500"
//             />
//           </div>

//           <select
//             value={statusFilter}
//             onChange={(event) =>
//               setStatusFilter(event.target.value)
//             }
//             className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
//           >
//             <option value="all">All statuses</option>

//             {APPOINTMENT_STATUSES.map((status) => (
//               <option key={status} value={status}>
//                 {APPOINTMENT_STATUS_LABELS[status]}
//               </option>
//             ))}
//           </select>

//           <select
//             value={dentistFilter}
//             onChange={(event) =>
//               setDentistFilter(event.target.value)
//             }
//             className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
//           >
//             <option value="all">All dentists</option>

//             {dentists.map((dentist) => (
//               <option key={dentist.id} value={dentist.id}>
//                 {dentist.name}
//               </option>
//             ))}
//           </select>
//         </div>

//         {notice && (
//           <p
//             role="status"
//             className="border-b border-line px-4 py-3 text-sm text-brand-700"
//           >
//             {notice}
//           </p>
//         )}

//         {visible.length === 0 ? (
//           <EmptyState
//             icon={CalendarDays}
//             title="No appointments found"
//             description="Try changing your search or filters. New patient bookings will appear here."
//           />
//         ) : (
//           <div className="overflow-x-auto">
//             <table className="w-full min-w-[850px] text-left text-sm">
//               <thead className="bg-surface text-xs uppercase text-muted">
//                 <tr>
//                   <th className="px-4 py-3">Patient</th>
//                   <th className="px-4 py-3">Treatment</th>
//                   <th className="px-4 py-3">Dentist</th>
//                   <th className="px-4 py-3">Date</th>
//                   <th className="px-4 py-3">Time</th>
//                   <th className="px-4 py-3">Status</th>
//                   <th className="px-4 py-3">Update</th>
//                 </tr>
//               </thead>

//               <tbody className="divide-y divide-line">
//                 {visible.map((row) => (
//                   <tr key={row.id}>
//                     <td className="px-4 py-4">
//                       <p className="font-medium">
//                         {row.patient?.full_name ??
//                           "Unknown patient"}
//                       </p>

//                       <p className="text-xs text-muted">
//                         {row.patient?.email ?? ""}
//                       </p>

//                       <p className="text-xs text-muted">
//                         {row.patient?.phone ?? ""}
//                       </p>
//                     </td>

//                     <td className="px-4 py-4">
//                       {row.treatment?.name ??
//                         "Treatment unavailable"}
//                     </td>

//                     <td className="px-4 py-4">
//                       {row.dentist?.full_name ?? "—"}
//                     </td>

//                     <td className="whitespace-nowrap px-4 py-4">
//                       {formatDate(row.starts_at)}
//                     </td>

//                     <td className="whitespace-nowrap px-4 py-4">
//                       {formatTime(row.starts_at)}
//                     </td>

//                     <td className="px-4 py-4">
//                       <AppointmentBadge status={row.status} />
//                     </td>

//                     <td className="px-4 py-4">
//                       <select
//                         disabled={pending}
//                         value={row.status}
//                         onChange={(event) =>
//                           updateStatus(
//                             row.id,
//                             event.target.value as AppointmentStatus
//                           )
//                         }
//                         className="rounded-md border border-line bg-white px-2 py-2 text-xs disabled:opacity-50"
//                       >
//                         {APPOINTMENT_STATUSES.map((status) => (
//                           <option key={status} value={status}>
//                             {APPOINTMENT_STATUS_LABELS[status]}
//                           </option>
//                         ))}
//                       </select>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         )}

//         <p className="border-t border-line px-4 py-3 text-xs text-muted">
//           Showing the latest {total} loaded appointments. The page currently loads up to 500 records.
//         </p>
//       </Card>
//     </>
//   );
// }








"use client";

import { useMemo, useState, useTransition } from "react";
import {
  CalendarDays,
  Search,
} from "lucide-react";

import {
  PageHeader,
  Card,
  AppointmentBadge,
  EmptyState,
} from "../../components/ui";

import {
  APPOINTMENT_STATUSES,
  APPOINTMENT_STATUS_LABELS,
  type AppointmentStatus,
} from "../../../lib/statuses";

import { resendConfirmationEmail, setAppointmentStatus } from "./actions";

type Patient = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
} | null;

type Treatment = {
  id: string;
  name: string;
} | null;

type Dentist = {
  id: string;
  full_name: string;
} | null;

export type AppointmentRow = {
  id: string;
  starts_at: string;
  ends_at: string;
  status: AppointmentStatus;
  patient: Patient;
  treatment: Treatment;
  dentist: Dentist;
  /** Status of the confirmation email: null means no email has been tried yet. */
  email_status: "sending" | "sent" | "failed" | null;
};

export default function AppointmentsClient({
  initialRows,
  timezone,
}: {
  initialRows: AppointmentRow[];
  timezone: string;
}) {
  const [rows, setRows] = useState(initialRows);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dentistFilter, setDentistFilter] = useState("all");
  const [notice, setNotice] = useState("");
  const [noticeIsError, setNoticeIsError] = useState(false);
  const [pending, startTransition] = useTransition();

  const dentists = useMemo(() => {
    const map = new Map<string, string>();

    rows.forEach((row) => {
      if (row.dentist) {
        map.set(row.dentist.id, row.dentist.full_name);
      }
    });

    return Array.from(map.entries()).map(([id, name]) => ({
      id,
      name,
    }));
  }, [rows]);

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();

    return rows.filter((row) => {
      const searchable = [
        row.patient?.full_name,
        row.patient?.email,
        row.patient?.phone,
        row.treatment?.name,
        row.dentist?.full_name,
      ];

      const matchesSearch =
        !query ||
        searchable.some((value) =>
          value?.toLowerCase().includes(query)
        );

      const matchesStatus =
        statusFilter === "all" ||
        row.status === statusFilter;

      const matchesDentist =
        dentistFilter === "all" ||
        row.dentist?.id === dentistFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesDentist
      );
    });
  }, [rows, search, statusFilter, dentistFilter]);

  function updateStatus(
    id: string,
    status: AppointmentStatus
  ) {
    startTransition(async () => {
      setNotice("");
      setNoticeIsError(false);

      const result = await setAppointmentStatus(id, status);

      if (!result.ok) {
        setNotice(result.message ?? "");
        setNoticeIsError(true);
        return;
      }

      setRows((previous) =>
        previous.map((row) =>
          row.id === id
            ? {
                ...row,
                status,
                email_status:
                  result.email === "sent"
                    ? "sent"
                    : result.email === "failed"
                      ? "failed"
                      : row.email_status,
              }
            : row
        )
      );

      setNotice(
        result.message || "Appointment status updated successfully."
      );
      // The appointment IS saved, but a failed email deserves attention.
      setNoticeIsError(result.email === "failed");
    });
  }

  function sendEmail(id: string) {
    startTransition(async () => {
      setNotice("");
      setNoticeIsError(false);

      const result = await resendConfirmationEmail(id);

      setNotice(result.message);
      setNoticeIsError(!result.ok);

      if (result.email === "sent" || result.email === "failed") {
        setRows((previous) =>
          previous.map((row) =>
            row.id === id
              ? { ...row, email_status: result.email as "sent" | "failed" }
              : row
          )
        );
      }
    });
  }

  function formatDate(iso: string) {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(iso));
  }

  function formatTime(iso: string) {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(iso));
  }

  const total = rows.length;
  const pendingCount = rows.filter(
    (row) => row.status === "pending"
  ).length;
  const confirmedCount = rows.filter(
    (row) => row.status === "confirmed"
  ).length;

  return (
    <>
      <PageHeader
        title="Appointments"
        description="Review and manage patient bookings."
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        {[
          ["Loaded appointments", total],
          ["Pending", pendingCount],
          ["Confirmed", confirmedCount],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-xl border border-line bg-white p-4"
          >
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-1 text-2xl font-semibold">
              {value}
            </p>
          </div>
        ))}
      </div>

      <Card title="Appointment records">
        <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted" />

            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search patient, treatment, email or dentist"
              className="w-full rounded-lg border border-line py-2.5 pl-9 pr-3 text-sm outline-none focus:border-brand-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
            className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
          >
            <option value="all">All statuses</option>

            {APPOINTMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {APPOINTMENT_STATUS_LABELS[status]}
              </option>
            ))}
          </select>

          <select
            value={dentistFilter}
            onChange={(event) =>
              setDentistFilter(event.target.value)
            }
            className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
          >
            <option value="all">All dentists</option>

            {dentists.map((dentist) => (
              <option key={dentist.id} value={dentist.id}>
                {dentist.name}
              </option>
            ))}
          </select>
        </div>

        {notice && (
          <p
            role="status"
            className={`border-b border-line px-4 py-3 text-sm ${
              noticeIsError ? "text-red-700" : "text-brand-700"
            }`}
          >
            {notice}
          </p>
        )}

        {visible.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="No appointments found"
            description="Try changing your search or filters. New patient bookings will appear here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left text-sm">
              <thead className="bg-surface text-xs uppercase text-muted">
                <tr>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Treatment</th>
                  <th className="px-4 py-3">Dentist</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Update</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-line">
                {visible.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-4">
                      <p className="font-medium">
                        {row.patient?.full_name ??
                          "Unknown patient"}
                      </p>

                      <p className="text-xs text-muted">
                        {row.patient?.email ?? ""}
                      </p>

                      <p className="text-xs text-muted">
                        {row.patient?.phone ?? ""}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      {row.treatment?.name ??
                        "Treatment unavailable"}
                    </td>

                    <td className="px-4 py-4">
                      {row.dentist?.full_name ?? "—"}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4">
                      {formatDate(row.starts_at)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4">
                      {formatTime(row.starts_at)}
                    </td>

                    <td className="px-4 py-4">
                      <AppointmentBadge status={row.status} />
                    </td>

                    <td className="px-4 py-4">
                      {row.status === "confirmed" ? (
                        <div className="space-y-1.5">
                          <p className="text-xs">
                            {row.email_status === "sent" ? (
                              <span className="font-medium text-emerald-700">
                                Email sent
                              </span>
                            ) : row.email_status === "failed" ? (
                              <span className="font-medium text-red-700">
                                Email failed
                              </span>
                            ) : row.email_status === "sending" ? (
                              <span className="text-amber-700">Sending...</span>
                            ) : (
                              <span className="text-muted">Not sent</span>
                            )}
                          </p>

                          {row.email_status !== "sent" && (
                            <button
                              type="button"
                              disabled={pending}
                              onClick={() => sendEmail(row.id)}
                              className="rounded-md border border-line bg-white px-2 py-1 text-xs font-medium hover:bg-surface disabled:opacity-50"
                            >
                              {row.email_status === null
                                ? "Send email"
                                : "Resend email"}
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-muted">—</span>
                      )}
                    </td>

                    <td className="px-4 py-4">
                      <select
                        disabled={pending}
                        value={row.status}
                        onChange={(event) =>
                          updateStatus(
                            row.id,
                            event.target.value as AppointmentStatus
                          )
                        }
                        className="rounded-md border border-line bg-white px-2 py-2 text-xs disabled:opacity-50"
                      >
                        {APPOINTMENT_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {APPOINTMENT_STATUS_LABELS[status]}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p className="border-t border-line px-4 py-3 text-xs text-muted">
          Showing the latest {total} loaded appointments. The page currently loads up to 500 records.
        </p>
      </Card>
    </>
  );
}
