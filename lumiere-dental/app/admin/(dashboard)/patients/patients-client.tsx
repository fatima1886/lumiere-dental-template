"use client";

import { useMemo, useState } from "react";
import { Search, Users, CalendarDays } from "lucide-react";
import {
  PageHeader,
  Card,
  EmptyState,
} from "../../components/ui";

type Appointment = {
  id: string;
  starts_at: string;
  status: string;
  treatment: { name: string } | { name: string }[] | null;
  dentist: { full_name: string } | { full_name: string }[] | null;
};

export type Patient = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  created_at: string;
  appointments: Appointment[];
};

function relation<T>(value: T | T[] | null): T | null {
  if (!value) return null;
  return Array.isArray(value) ? value[0] ?? null : value;
}

export default function PatientsClient({
  initialPatients,
}: {
  initialPatients: Patient[];
}) {
  const [search, setSearch] = useState("");
  const [selectedPatient, setSelectedPatient] =
    useState<Patient | null>(null);

  const filteredPatients = useMemo(() => {
    const term = search.trim().toLowerCase();

    return initialPatients.filter((patient) =>
      [
        patient.full_name,
        patient.email,
        patient.phone,
      ].some((value) => value?.toLowerCase().includes(term))
    );
  }, [initialPatients, search]);

  const totalAppointments = initialPatients.reduce(
    (total, patient) => total + patient.appointments.length,
    0
  );

  return (
    <>
      <PageHeader
        title="Patients"
        description="View patient contact details and their appointment history."
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-white p-4">
          <div className="flex items-center gap-2 text-sm text-muted">
            <Users className="h-4 w-4" />
            Total patients
          </div>
          <p className="mt-2 text-2xl font-semibold">
            {initialPatients.length}
          </p>
        </div>

        <div className="rounded-xl border border-line bg-white p-4">
          <div className="flex items-center gap-2 text-sm text-muted">
            <CalendarDays className="h-4 w-4" />
            Total appointments
          </div>
          <p className="mt-2 text-2xl font-semibold">
            {totalAppointments}
          </p>
        </div>
      </div>

      <Card title="Patient directory">
        <div className="border-b border-line p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, email or phone..."
              className="w-full rounded-lg border border-line py-2.5 pl-9 pr-3 text-sm outline-none focus:border-brand-500"
            />
          </div>
        </div>

        {filteredPatients.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No patients found"
            description="Patients who book appointments will appear here."
          />
        ) : (
          <div className="divide-y divide-line">
            {filteredPatients.map((patient) => (
              <button
                key={patient.id}
                type="button"
                onClick={() => setSelectedPatient(patient)}
                className="flex w-full flex-col gap-3 p-4 text-left hover:bg-surface sm:flex-row sm:items-center"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface font-semibold text-brand-700">
                  {patient.full_name
                    .split(" ")
                    .map((part) => part[0])
                    .slice(0, 2)
                    .join("")
                    .toUpperCase()}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">
                    {patient.full_name}
                  </p>
                  <p className="truncate text-sm text-muted">
                    {patient.email}
                  </p>
                  <p className="text-sm text-muted">
                    {patient.phone}
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-sm font-medium">
                    {patient.appointments.length} appointments
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    View patient details →
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </Card>

      {selectedPatient && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-3 sm:p-6">
          <div className="my-4 w-full max-w-2xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-line p-5">
              <div>
                <h2 className="text-lg font-semibold">
                  {selectedPatient.full_name}
                </h2>
                <p className="text-sm text-muted">
                  Patient details and appointment history
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPatient(null)}
                className="rounded-lg border border-line px-3 py-2 text-sm hover:bg-surface"
              >
                Close
              </button>
            </div>

            <div className="space-y-2 border-b border-line p-5 text-sm">
              <p>
                <strong>Email:</strong> {selectedPatient.email}
              </p>
              <p>
                <strong>Phone:</strong> {selectedPatient.phone}
              </p>
              <p>
                <strong>Registered:</strong>{" "}
                {new Date(selectedPatient.created_at).toLocaleDateString()}
              </p>
            </div>

            <div className="p-5">
              <h3 className="mb-3 font-semibold">
                Appointment history
              </h3>

              {selectedPatient.appointments.length === 0 ? (
                <p className="text-sm text-muted">
                  No appointments recorded.
                </p>
              ) : (
                <div className="space-y-3">
                  {selectedPatient.appointments
                    .slice()
                    .sort(
                      (a, b) =>
                        new Date(b.starts_at).getTime() -
                        new Date(a.starts_at).getTime()
                    )
                    .map((appointment) => {
                      const treatment = relation(appointment.treatment);
                      const dentist = relation(appointment.dentist);

                      return (
                        <div
                          key={appointment.id}
                          className="rounded-lg border border-line p-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-medium">
                              {treatment?.name ?? "Treatment"}
                            </p>
                            <span className="rounded-full bg-surface px-2 py-1 text-xs capitalize">
                              {appointment.status.replace("_", " ")}
                            </span>
                          </div>

                          <p className="mt-1 text-sm text-muted">
                            {new Date(
                              appointment.starts_at
                            ).toLocaleString()}
                          </p>

                          {dentist && (
                            <p className="mt-1 text-xs text-muted">
                              Dentist: {dentist.full_name}
                            </p>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}