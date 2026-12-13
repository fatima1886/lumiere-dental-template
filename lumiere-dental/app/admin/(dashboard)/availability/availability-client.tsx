
"use client";

import {
  useEffect,
  useMemo,
  useState,
  useTransition,
  type SubmitEvent as FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Trash2,
  Pencil,
  CalendarOff,
  Clock,
  Users,
  X,
} from "lucide-react";

import { PageHeader, Card, EmptyState } from "../../components/ui";

import {
  createDentist,
  updateDentist,
  setDentistActive,
  saveWorkingDay,
  addScheduleBreak,
  deleteScheduleBreak,
  addBlockedDate,
  deleteBlockedDate,
} from "./actions";

type Dentist = {
  id: string;
  full_name: string;
  title: string;
  is_active: boolean;
  sort_order: number;
};

type WorkingHour = {
  id: string;
  dentist_id: string;
  weekday: number;
  opens_at: string;
  closes_at: string;
};

type ScheduleBreak = {
  id: string;
  dentist_id: string;
  weekday: number;
  starts_at: string;
  ends_at: string;
  label: string;
};

type BlockedDate = {
  id: string;
  dentist_id: string | null;
  starts_on: string;
  ends_on: string;
  reason: string;
};

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function timeValue(value: string) {
  return value?.slice(0, 5) ?? "";
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${value}T12:00:00Z`));
}

export default function AvailabilityClient({
  initialDentists,
  initialHours,
  initialBreaks,
  initialBlockedDates,
}: {
  initialDentists: Dentist[];
  initialHours: WorkingHour[];
  initialBreaks: ScheduleBreak[];
  initialBlockedDates: BlockedDate[];
}) {
  const router = useRouter();


  const [dentists, setDentists] = useState(initialDentists);
  const [hours, setHours] = useState(initialHours);
  const [breaks, setBreaks] = useState(initialBreaks);
  const [blockedDates, setBlockedDates] = useState(initialBlockedDates);

  // Update client state whenever refreshed server data arrives.
useEffect(() => {
  setDentists(initialDentists);
}, [initialDentists]);

useEffect(() => {
  setHours(initialHours);
}, [initialHours]);

useEffect(() => {
  setBreaks(initialBreaks);
}, [initialBreaks]);

useEffect(() => {
  setBlockedDates(initialBlockedDates);
}, [initialBlockedDates]);

  const [selectedDentistId, setSelectedDentistId] = useState(
    initialDentists.find((item) => item.is_active)?.id ??
      initialDentists[0]?.id ??
      ""
  );

// Automatically select a dentist when the list first becomes available.
useEffect(() => {
  if (dentists.length === 0) {
    setSelectedDentistId("");
    return;
  }

  const selectedStillExists = dentists.some(
    (dentist) => dentist.id === selectedDentistId
  );

  if (!selectedStillExists) {
    const firstActiveDentist = dentists.find(
      (dentist) => dentist.is_active
    );

    setSelectedDentistId(
      firstActiveDentist?.id ?? dentists[0].id
    );
  }
}, [dentists, selectedDentistId]);

  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const [newDentistName, setNewDentistName] = useState("");
  const [newDentistTitle, setNewDentistTitle] = useState("");

  const [editingDentist, setEditingDentist] = useState<Dentist | null>(null);
  const [editName, setEditName] = useState("");
  const [editTitle, setEditTitle] = useState("");

  const [breakDay, setBreakDay] = useState("1");
  const [breakStart, setBreakStart] = useState("12:00");
  const [breakEnd, setBreakEnd] = useState("13:00");
  const [breakLabel, setBreakLabel] = useState("Lunch");

  const [blockedDentist, setBlockedDentist] = useState("all");
  const [blockedStart, setBlockedStart] = useState("");
  const [blockedEnd, setBlockedEnd] = useState("");
  const [blockedReason, setBlockedReason] = useState("");

  const selectedDentist = dentists.find(
    (item) => item.id === selectedDentistId
  );

  const selectedHours = useMemo(
    () => hours.filter((item) => item.dentist_id === selectedDentistId),
    [hours, selectedDentistId]
  );

  const selectedBreaks = useMemo(
    () => breaks.filter((item) => item.dentist_id === selectedDentistId),
    [breaks, selectedDentistId]
  );

  function showResult(result: {
    ok: boolean;
    message?: string;
  }) {
    setMessage(
      result.ok
        ? result.message ?? "Saved successfully."
        : result.message ?? "Something went wrong."
    );

    if (result.ok) {
      router.refresh();
    }
  }

  function runAction(action: () => Promise<{
    ok: boolean;
    message?: string;
  }>) {
    setMessage("");

    startTransition(async () => {
      const result = await action();
      showResult(result);
    });
  }

  function openEditDentist(dentist: Dentist) {
    setEditingDentist(dentist);
    setEditName(dentist.full_name);
    setEditTitle(dentist.title);
    setMessage("");
  }

  function handleCreateDentist(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    runAction(async () => {
      const result = await createDentist({
        full_name: newDentistName,
        title: newDentistTitle,
      });

      if (result.ok) {
        setNewDentistName("");
        setNewDentistTitle("");
      }

      return result;
    });
  }

  function handleUpdateDentist(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingDentist) return;

    runAction(async () => {
      const result = await updateDentist(editingDentist.id, {
        full_name: editName,
        title: editTitle,
      });

      if (result.ok) setEditingDentist(null);
      return result;
    });
  }

  function toggleDentist(dentist: Dentist) {
    const nextActive = !dentist.is_active;

    if (
      !nextActive &&
      !window.confirm(
        `Deactivate ${dentist.full_name}? They will no longer be available for new bookings. Existing appointments will remain.`
      )
    ) {
      return;
    }

    runAction(() => setDentistActive(dentist.id, nextActive));

    if (!nextActive && selectedDentistId === dentist.id) {
      const other = dentists.find(
        (item) => item.id !== dentist.id && item.is_active
      );
      if (other) setSelectedDentistId(other.id);
    }
  }

  function handleSaveDay(
    weekday: number,
    enabled: boolean,
    opensAt: string,
    closesAt: string
  ) {
    if (!selectedDentistId) return;

    runAction(async () => {
      const result = await saveWorkingDay({
        dentistId: selectedDentistId,
        weekday,
        enabled,
        opensAt,
        closesAt,
      });

      if (result.ok) {
        setHours((current) => {
          const withoutDay = current.filter(
            (item) =>
              !(
                item.dentist_id === selectedDentistId &&
                item.weekday === weekday
              )
          );

          if (!enabled) return withoutDay;

          return [
            ...withoutDay,
            {
              id: `temporary-${selectedDentistId}-${weekday}`,
              dentist_id: selectedDentistId,
              weekday,
              opens_at: `${opensAt}:00`,
              closes_at: `${closesAt}:00`,
            },
          ];
        });
      }

      return result;
    });
  }

  function handleAddBreak(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!selectedDentistId) return;

    runAction(async () => {
      const result = await addScheduleBreak({
        dentistId: selectedDentistId,
        weekday: Number(breakDay),
        startsAt: breakStart,
        endsAt: breakEnd,
        label: breakLabel,
      });

      if (result.ok) {
        setBreakLabel("Lunch");
      }

      return result;
    });
  }

  function handleAddBlockedDate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    runAction(async () => {
      const result = await addBlockedDate({
        dentistId: blockedDentist,
        startsOn: blockedStart,
        endsOn: blockedEnd,
        reason: blockedReason,
      });

      if (result.ok) {
        setBlockedStart("");
        setBlockedEnd("");
        setBlockedReason("");
      }

      return result;
    });
  }

  return (
    <div>
      <PageHeader
        title="Availability & Schedule"
        description="Manage dentists, weekly working hours, breaks and clinic closures."
      />

      {message && (
        <div
          role="status"
          className="mb-5 flex items-start justify-between gap-3 rounded-lg border border-line bg-white px-4 py-3 text-sm text-ink"
        >
          <span>{message}</span>
          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label="Dismiss message"
            className="text-muted hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Dentists */}
      <div className="mb-6">
        <Card title="Dentists">
          <div className="grid gap-4 p-5 lg:grid-cols-2">
            <div className="space-y-3">
              {dentists.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No dentists added"
                  description="Add your first dentist to start configuring appointment availability."
                />
              ) : (
                dentists.map((dentist) => (
                  <div
                    key={dentist.id}
                    className={`rounded-xl border p-4 ${
                      selectedDentistId === dentist.id
                        ? "border-brand-300 bg-brand-50/40"
                        : "border-line bg-white"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedDentistId(dentist.id)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <p className="font-semibold text-ink">
                          {dentist.full_name}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          {dentist.title || "Dentist"}
                        </p>
                        <span
                          className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                            dentist.is_active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {dentist.is_active ? "Active" : "Inactive"}
                        </span>
                      </button>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => openEditDentist(dentist)}
                          className="text-sm text-brand-700 hover:underline"
                        >
                          <Pencil className="mr-1 inline h-3.5 w-3.5" />
                          Edit
                        </button>

                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => toggleDentist(dentist)}
                          className="text-sm font-medium text-muted hover:text-ink disabled:opacity-50"
                        >
                          {dentist.is_active ? "Deactivate" : "Activate"}
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="rounded-xl bg-surface p-4">
              {editingDentist ? (
                <form onSubmit={handleUpdateDentist} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-ink">Edit dentist</h3>
                    <button
                      type="button"
                      onClick={() => setEditingDentist(null)}
                      className="text-muted hover:text-ink"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <label className="block text-xs font-medium text-muted">
                    Full name
                    <input
                      value={editName}
                      onChange={(event) => setEditName(event.target.value)}
                      required
                      minLength={2}
                      maxLength={120}
                      className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink"
                    />
                  </label>

                  <label className="block text-xs font-medium text-muted">
                    Professional title
                    <input
                      value={editTitle}
                      onChange={(event) => setEditTitle(event.target.value)}
                      maxLength={80}
                      placeholder="DDS, Orthodontist"
                      className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={isPending}
                    className="rounded-lg bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    {isPending ? "Saving..." : "Save changes"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleCreateDentist} className="space-y-3">
                  <h3 className="font-semibold text-ink">Add a dentist</h3>
                  <p className="text-xs leading-5 text-muted">
                    Dentists are appointment providers. They do not need separate admin login accounts.
                  </p>

                  <label className="block text-xs font-medium text-muted">
                    Full name
                    <input
                      value={newDentistName}
                      onChange={(event) => setNewDentistName(event.target.value)}
                      required
                      minLength={2}
                      maxLength={120}
                      placeholder="Dr. Sarah Johnson"
                      className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink"
                    />
                  </label>

                  <label className="block text-xs font-medium text-muted">
                    Professional title
                    <input
                      value={newDentistTitle}
                      onChange={(event) => setNewDentistTitle(event.target.value)}
                      maxLength={80}
                      placeholder="DDS, General Dentist"
                      className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={isPending}
                    className="inline-flex items-center gap-2 rounded-lg bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    <Plus className="h-4 w-4" />
                    {isPending ? "Adding..." : "Add dentist"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </Card>
      </div>

      {/* Selected dentist schedule */}
      {selectedDentist ? (
        <>
          <div className="mb-6">
            <Card title={`Weekly hours — ${selectedDentist.full_name}`}>
              <div className="divide-y divide-line">
                {DAYS.map((day, weekday) => {
                  const record = selectedHours.find(
                    (item) => item.weekday === weekday
                  );

                  return (
                    <WorkingDayRow
                      key={`${selectedDentistId}-${weekday}`}
                      day={day}
                      weekday={weekday}
                      record={record}
                      disabled={isPending || !selectedDentist.is_active}
                      onSave={handleSaveDay}
                    />
                  );
                })}
              </div>

              {!selectedDentist.is_active && (
                <p className="border-t border-line px-5 py-3 text-xs text-amber-700">
                  This dentist is inactive. Activate them before changing their schedule.
                </p>
              )}
            </Card>
          </div>

          {/* Recurring breaks */}
          <div className="mb-6">
            <Card title={`Recurring breaks — ${selectedDentist.full_name}`}>
              <div className="p-5">
                <form
                  onSubmit={handleAddBreak}
                  className="grid gap-3 rounded-xl bg-surface p-4 sm:grid-cols-2 lg:grid-cols-5"
                >
                  <label className="text-xs font-medium text-muted">
                    Day
                    <select
                      value={breakDay}
                      onChange={(event) => setBreakDay(event.target.value)}
                      className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink"
                    >
                      {DAYS.map((day, index) => (
                        <option key={day} value={index}>
                          {day}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="text-xs font-medium text-muted">
                    Starts
                    <input
                      type="time"
                      value={breakStart}
                      onChange={(event) => setBreakStart(event.target.value)}
                      required
                      className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink"
                    />
                  </label>

                  <label className="text-xs font-medium text-muted">
                    Ends
                    <input
                      type="time"
                      value={breakEnd}
                      onChange={(event) => setBreakEnd(event.target.value)}
                      required
                      className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink"
                    />
                  </label>

                  <label className="text-xs font-medium text-muted">
                    Label
                    <input
                      value={breakLabel}
                      onChange={(event) => setBreakLabel(event.target.value)}
                      maxLength={60}
                      placeholder="Lunch"
                      className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={isPending || !selectedDentist.is_active}
                    className="self-end rounded-lg bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    Add break
                  </button>
                </form>

                <div className="mt-5 space-y-2">
                  {selectedBreaks.length === 0 ? (
                    <p className="py-4 text-center text-sm text-muted">
                      No recurring breaks added for this dentist.
                    </p>
                  ) : (
                    selectedBreaks.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line px-4 py-3"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                            <Clock className="h-4 w-4" />
                          </span>
                          <div>
                            <p className="text-sm font-medium text-ink">
                              {item.label}
                            </p>
                            <p className="mt-1 text-xs text-muted">
                              {DAYS[item.weekday]} · {timeValue(item.starts_at)} – {timeValue(item.ends_at)}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() =>
                            runAction(() => deleteScheduleBreak(item.id))
                          }
                          className="text-sm text-red-600 hover:text-red-800 disabled:opacity-50"
                        >
                          <Trash2 className="mr-1 inline h-4 w-4" />
                          Remove
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </Card>
          </div>
        </>
      ) : (
        <div className="mb-6 rounded-xl border border-line bg-white p-6 text-center">
          <p className="font-medium text-ink">Select or add a dentist</p>
          <p className="mt-1 text-sm text-muted">
            Weekly hours and breaks will appear here.
          </p>
        </div>
      )}

      {/* Blocked dates */}
      <div className="mb-6">
        <Card title="Holidays & blocked dates">
          <div className="p-5">
            <form
              onSubmit={handleAddBlockedDate}
              className="grid gap-3 rounded-xl bg-surface p-4 sm:grid-cols-2 lg:grid-cols-5"
            >
              <label className="text-xs font-medium text-muted">
                Apply to
                <select
                  value={blockedDentist}
                  onChange={(event) => setBlockedDentist(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink"
                >
                  <option value="all">Whole clinic</option>
                  {dentists
                    .filter((item) => item.is_active)
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.full_name}
                      </option>
                    ))}
                </select>
              </label>

              <label className="text-xs font-medium text-muted">
                Start date
                <input
                  type="date"
                  value={blockedStart}
                  onChange={(event) => setBlockedStart(event.target.value)}
                  required
                  className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink"
                />
              </label>

              <label className="text-xs font-medium text-muted">
                End date
                <input
                  type="date"
                  value={blockedEnd}
                  onChange={(event) => setBlockedEnd(event.target.value)}
                  min={blockedStart || undefined}
                  required
                  className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink"
                />
              </label>

              <label className="text-xs font-medium text-muted">
                Reason
                <input
                  value={blockedReason}
                  onChange={(event) => setBlockedReason(event.target.value)}
                  maxLength={150}
                  placeholder="Holiday, vacation..."
                  className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink"
                />
              </label>

              <button
                type="submit"
                disabled={isPending}
                className="self-end rounded-lg bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              >
                Block dates
              </button>
            </form>

            <div className="mt-5 space-y-2">
              {blockedDates.length === 0 ? (
                <EmptyState
                  icon={CalendarOff}
                  title="No blocked dates"
                  description="Add holidays or dentist time off above."
                />
              ) : (
                blockedDates.map((item) => {
                  const dentist = dentists.find(
                    (person) => person.id === item.dentist_id
                  );

                  return (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line px-4 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-50 text-rose-700">
                          <CalendarOff className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="text-sm font-medium text-ink">
                            {item.reason || "Blocked dates"}
                          </p>
                          <p className="mt-1 text-xs text-muted">
                            {formatDate(item.starts_on)}
                            {item.starts_on !== item.ends_on
                              ? ` – ${formatDate(item.ends_on)}`
                              : ""}
                            {" · "}
                            {item.dentist_id
                              ? dentist?.full_name ?? "Dentist"
                              : "Whole clinic"}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          runAction(() => deleteBlockedDate(item.id))
                        }
                        className="text-sm text-red-600 hover:text-red-800 disabled:opacity-50"
                      >
                        <Trash2 className="mr-1 inline h-4 w-4" />
                        Remove
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

function WorkingDayRow({
  day,
  weekday,
  record,
  disabled,
  onSave,
}: {
  day: string;
  weekday: number;
  record?: WorkingHour;
  disabled: boolean;
  onSave: (
    weekday: number,
    enabled: boolean,
    opensAt: string,
    closesAt: string
  ) => void;
}) {
  const [enabled, setEnabled] = useState(Boolean(record));
  const [opensAt, setOpensAt] = useState(
    record ? timeValue(record.opens_at) : "09:00"
  );
  const [closesAt, setClosesAt] = useState(
    record ? timeValue(record.closes_at) : "17:00"
  );

  return (
    <div className="grid gap-3 px-5 py-4 sm:grid-cols-[130px_1fr_auto] sm:items-center">
      <div>
        <p className="text-sm font-semibold text-ink">{day}</p>
        <p className="mt-1 text-xs text-muted">
          {enabled ? "Open" : "Closed"}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={enabled}
            disabled={disabled}
            onChange={(event) => setEnabled(event.target.checked)}
            className="h-4 w-4 accent-[var(--color-brand-700)]"
          />
          Open
        </label>

        {enabled && (
          <>
            <label className="text-xs text-muted">
              Opens
              <input
                type="time"
                value={opensAt}
                disabled={disabled}
                onChange={(event) => setOpensAt(event.target.value)}
                className="ml-2 rounded-lg border border-line bg-white px-2 py-2 text-sm text-ink"
              />
            </label>

            <label className="text-xs text-muted">
              Closes
              <input
                type="time"
                value={closesAt}
                disabled={disabled}
                onChange={(event) => setClosesAt(event.target.value)}
                className="ml-2 rounded-lg border border-line bg-white px-2 py-2 text-sm text-ink"
              />
            </label>
          </>
        )}
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={() => onSave(weekday, enabled, opensAt, closesAt)}
        className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-ink hover:bg-surface disabled:opacity-50"
      >
        Save
      </button>
    </div>
  );
}
