import { requireOwner } from "../../lib/auth";
import { getOverview } from "../../lib/dashboard";
import { formatDateLong } from "../../lib/booking";
import { formatDateShort } from "../../lib/adminFormat";
import { APPOINTMENT_STATUSES, APPOINTMENT_STATUS_LABELS } from "../../lib/statuses";
import { AppointmentTable } from "../components/AppointmentTable";
import { IconCalendar, IconClock, IconInbox, IconMail, IconUsers } from "../components/icons";
import {
  APPOINTMENT_BAR_COLORS,
  Card,
  EmptyState,
  InquiryBadge,
  LoadError,
  PageHeader,
  StatCard,
} from "../components/ui";

export const metadata = { title: "Overview | Clinic Admin" };

// Private page: it always waits for the login check, so it may load normally.
export const instant = false;

export default async function AdminOverviewPage() {
  const { supabase } = await requireOwner();
  const overview = await getOverview(supabase);

  const statusTotal = overview.totalAppointments ?? 0;

  return (
    <>
      <PageHeader title="Overview" description={`Today is ${formatDateLong(overview.todayKey)}.`} />

      {overview.failedParts.length > 0 ? (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          Some information could not be loaded ({overview.failedParts.join(", ")}). Those numbers
          show a dash. Please refresh the page; if it keeps happening, contact your website
          developer.
        </div>
      ) : null}

      {/* Summary numbers */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Total Appointments"
          value={overview.totalAppointments}
          hint="All time"
          href="/admin/appointments"
          icon={IconCalendar}
        />
        <StatCard
          label="Today's Appointments"
          value={overview.todayAppointments}
          hint="Not counting cancelled or no-shows"
          href="/admin/appointments"
          icon={IconClock}
          tone="sky"
        />
        <StatCard
          label="Pending"
          value={overview.pendingAppointments}
          hint="Waiting for your confirmation"
          href="/admin/appointments"
          icon={IconCalendar}
          tone="amber"
        />
        <StatCard
          label="Confirmed"
          value={overview.confirmedAppointments}
          hint="Confirmed with the patient"
          href="/admin/appointments"
          icon={IconCalendar}
          tone="emerald"
        />
        <StatCard
          label="Total Patients"
          value={overview.totalPatients}
          hint="People who have booked"
          href="/admin/patients"
          icon={IconUsers}
        />
        <StatCard
          label="New Inquiries"
          value={overview.newInquiries}
          hint="Not answered yet"
          href="/admin/inquiries"
          icon={IconMail}
          tone="violet"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <Card title="Upcoming appointments" action={{ href: "/admin/appointments", label: "View all" }}>
            {overview.upcoming === null ? (
              <LoadError what="upcoming appointments" />
            ) : overview.upcoming.length === 0 ? (
              <EmptyState
                icon={IconCalendar}
                title="No upcoming appointments"
                description="Pending and confirmed appointments from now on will appear here."
              />
            ) : (
              <AppointmentTable
                rows={overview.upcoming}
                timezone={overview.timezone}
                showDentist={overview.showDentist}
              />
            )}
          </Card>
        </div>

        <Card title="Appointment status">
          {overview.totalAppointments === null ? (
            <LoadError what="the status summary" />
          ) : statusTotal === 0 ? (
            <EmptyState
              icon={IconInbox}
              title="No appointments yet"
              description="When patients book on your website, a summary will show here."
            />
          ) : (
            <ul className="space-y-4 p-5">
              {APPOINTMENT_STATUSES.map((status) => {
                const count = overview.statusCounts[status] ?? 0;
                const percent = Math.round((count / statusTotal) * 100);
                return (
                  <li key={status}>
                    <div className="flex items-baseline justify-between text-sm">
                      <span className="font-medium text-ink">{APPOINTMENT_STATUS_LABELS[status]}</span>
                      <span className="text-muted">
                        {count.toLocaleString("en-US")} ({percent}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface" aria-hidden="true">
                      <div
                        className={`h-full rounded-full ${APPOINTMENT_BAR_COLORS[status]}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <Card title="Recent appointments" action={{ href: "/admin/appointments", label: "View all" }}>
            {overview.recentAppointments === null ? (
              <LoadError what="recent appointments" />
            ) : overview.recentAppointments.length === 0 ? (
              <EmptyState
                icon={IconCalendar}
                title="No appointments yet"
                description="The newest bookings from your website will appear here."
              />
            ) : (
              <AppointmentTable
                rows={overview.recentAppointments}
                timezone={overview.timezone}
                showDentist={overview.showDentist}
              />
            )}
          </Card>
        </div>

        <Card title="Recent inquiries" action={{ href: "/admin/inquiries", label: "View all" }}>
          {overview.recentInquiries === null ? (
            <LoadError what="recent inquiries" />
          ) : overview.recentInquiries.length === 0 ? (
            <EmptyState
              icon={IconMail}
              title="No inquiries yet"
              description="Messages sent from your website's Contact page will appear here."
            />
          ) : (
            <ul className="divide-y divide-line">
              {overview.recentInquiries.map((inquiry) => (
                <li key={inquiry.id} className="px-5 py-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="truncate text-sm font-medium text-ink">{inquiry.fullName}</p>
                    <InquiryBadge status={inquiry.status} />
                  </div>
                  <p className="mt-0.5 truncate text-sm text-muted">{inquiry.subject}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {formatDateShort(inquiry.createdAt, overview.timezone)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}