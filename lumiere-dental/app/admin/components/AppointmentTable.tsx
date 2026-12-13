import type { AppointmentSummary } from "../../lib/dashboard";
import { formatDateTimeShort } from "../../lib/adminFormat";
import { AppointmentBadge } from "./ui";

/** A simple read-only list of appointments (used on the Overview page). */
export function AppointmentTable({
  rows,
  timezone,
  showDentist,
}: {
  rows: AppointmentSummary[];
  timezone: string;
  showDentist: boolean;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[34rem] text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
            <th scope="col" className="px-5 py-3 font-medium">
              Patient
            </th>
            <th scope="col" className="px-3 py-3 font-medium">
              Treatment
            </th>
            {showDentist ? (
              <th scope="col" className="px-3 py-3 font-medium">
                Dentist
              </th>
            ) : null}
            <th scope="col" className="px-3 py-3 font-medium">
              When
            </th>
            <th scope="col" className="px-5 py-3 font-medium">
              Status
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row) => (
            <tr key={row.id}>
              <td className="px-5 py-3 font-medium text-ink">{row.patient}</td>
              <td className="px-3 py-3 text-muted">{row.treatment}</td>
              {showDentist ? <td className="px-3 py-3 text-muted">{row.dentist || "—"}</td> : null}
              <td className="whitespace-nowrap px-3 py-3 text-muted">
                {formatDateTimeShort(row.startsAt, timezone)}
              </td>
              <td className="px-5 py-3">
                <AppointmentBadge status={row.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}