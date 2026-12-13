
"use client";

import { useState, useTransition } from "react";
import { updateClinicSettings } from "./actions";
import { Card, PageHeader } from "../../components/ui";

type Settings = {
  clinic_name: string;
  timezone: string;
  slot_interval_minutes: number;
  booking_window_days: number;
  min_notice_hours: number;
};

const timezones = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Phoenix",
  "America/Anchorage",
  "Pacific/Honolulu",
];

export default function SettingsClient({
  initialSettings,
}: {
  initialSettings: Settings;
}) {
  const [settings, setSettings] = useState(initialSettings);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function updateField<K extends keyof Settings>(
    field: K,
    value: Settings[K]
  ) {
    setSettings((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    startTransition(async () => {
      const result = await updateClinicSettings(settings);

      if (!result.success) {
        setMessage(result.error || "Something went wrong.");
        return;
      }

      setMessage("Clinic settings saved successfully.");
    });
  }

  const inputClass =
    "mt-2 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100";

  return (
    <div>
      <PageHeader
        title="Clinic Settings"
        description="Manage your clinic's booking preferences and basic information."
      />

      <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
        <Card title="Clinic information">
          <div className="space-y-5 p-5">
            <div>
              <label className="text-sm font-medium text-ink">
                Clinic name
              </label>
              <input
                className={inputClass}
                value={settings.clinic_name}
                onChange={(e) => updateField("clinic_name", e.target.value)}
                required
                minLength={2}
                maxLength={120}
              />
            </div>

            <div>
              <label className="text-sm font-medium text-ink">
                Clinic timezone
              </label>
              <select
                className={inputClass}
                value={settings.timezone}
                onChange={(e) => updateField("timezone", e.target.value)}
              >
                {!timezones.includes(settings.timezone) && (
                  <option value={settings.timezone}>
                    {settings.timezone}
                  </option>
                )}
                {timezones.map((timezone) => (
                  <option key={timezone} value={timezone}>
                    {timezone.replaceAll("_", " ")}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-muted">
                Appointment times are calculated using this timezone.
              </p>
            </div>
          </div>
        </Card>

        <Card title="Appointment booking settings">
          <div className="space-y-5 p-5">
            <div>
              <label className="text-sm font-medium text-ink">
                Appointment slot interval
              </label>
              <select
                className={inputClass}
                value={settings.slot_interval_minutes}
                onChange={(e) =>
                  updateField("slot_interval_minutes", Number(e.target.value))
                }
              >
                {[5, 10, 15, 20, 30, 60].map((minutes) => (
                  <option key={minutes} value={minutes}>
                    Every {minutes} minutes
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-ink">
                Booking window (days)
              </label>
              <input
                type="number"
                className={inputClass}
                min={1}
                max={365}
                value={settings.booking_window_days}
                onChange={(e) =>
                  updateField("booking_window_days", Number(e.target.value))
                }
                required
              />
              <p className="mt-1 text-xs text-muted">
                How far into the future patients can book appointments.
              </p>
            </div>

            <div>
              <label className="text-sm font-medium text-ink">
                Minimum booking notice (hours)
              </label>
              <input
                type="number"
                className={inputClass}
                min={0}
                value={settings.min_notice_hours}
                onChange={(e) =>
                  updateField("min_notice_hours", Number(e.target.value))
                }
                required
              />
              <p className="mt-1 text-xs text-muted">
                For example, 12 means patients must book at least 12 hours ahead.
              </p>
            </div>
          </div>
        </Card>

        {message && (
          <p
            role="status"
            className={`rounded-lg p-3 text-sm ${
              message.includes("successfully")
                ? "bg-emerald-50 text-emerald-700"
                : "bg-red-50 text-red-700"
            }`}
          >
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Saving..." : "Save settings"}
        </button>
      </form>
    </div>
  );
}
