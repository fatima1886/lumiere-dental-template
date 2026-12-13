
"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "../../../lib/auth";

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function validId(value: string) {
  return typeof value === "string" && UUID.test(value);
}

function validWeekday(value: number) {
  return Number.isInteger(value) && value >= 0 && value <= 6;
}

function validTime(value: string) {
  return typeof value === "string" && TIME.test(value);
}

function validDate(value: string) {
  if (!DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value;
}

function refreshAvailability() {
  revalidatePath("/admin/availability");
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function createDentist(input: {
  full_name: string;
  title: string;
}) {
  const full_name = input.full_name?.trim();
  const title = input.title?.trim() ?? "";

  if (
    !full_name ||
    full_name.length < 2 ||
    full_name.length > 120 ||
    title.length > 80
  ) {
    return { ok: false, message: "Enter a valid dentist name and title." };
  }

  const { supabase } = await requireOwner();

  const { data: lastDentist } = await supabase
    .from("dentists")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { error } = await supabase.from("dentists").insert({
    full_name,
    title,
    is_active: true,
    sort_order: (lastDentist?.sort_order ?? 0) + 1,
  });

  if (error) {
    console.error("Create dentist failed:", error.message);
    return { ok: false, message: "Could not add this dentist." };
  }

  refreshAvailability();
  return { ok: true, message: "Dentist added successfully." };
}

export async function updateDentist(
  id: string,
  input: { full_name: string; title: string }
) {
  const full_name = input.full_name?.trim();
  const title = input.title?.trim() ?? "";

  if (
    !validId(id) ||
    !full_name ||
    full_name.length < 2 ||
    full_name.length > 120 ||
    title.length > 80
  ) {
    return { ok: false, message: "Enter valid dentist details." };
  }

  const { supabase } = await requireOwner();

  const { data, error } = await supabase
    .from("dentists")
    .update({ full_name, title })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    console.error("Update dentist failed:", error?.message);
    return { ok: false, message: "Could not update this dentist." };
  }

  refreshAvailability();
  return { ok: true, message: "Dentist details updated." };
}

export async function setDentistActive(id: string, active: boolean) {
  if (!validId(id) || typeof active !== "boolean") {
    return { ok: false, message: "Invalid dentist." };
  }

  const { supabase } = await requireOwner();

  if (!active) {
    const { count, error: countError } = await supabase
      .from("dentists")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true);

    if (countError) {
      console.error("Active dentist count failed:", countError.message);
      return { ok: false, message: "Could not check active dentists." };
    }

    if ((count ?? 0) <= 1) {
      return {
        ok: false,
        message: "At least one dentist must remain active.",
      };
    }
  }

  const { data, error } = await supabase
    .from("dentists")
    .update({ is_active: active })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    console.error("Dentist activation update failed:", error?.message);
    return { ok: false, message: "Could not update dentist availability." };
  }

  refreshAvailability();
  return {
    ok: true,
    message: active ? "Dentist activated." : "Dentist deactivated.",
  };
}

export async function saveWorkingDay(input: {
  dentistId: string;
  weekday: number;
  enabled: boolean;
  opensAt: string;
  closesAt: string;
}) {
  const { dentistId, weekday, enabled, opensAt, closesAt } = input;

  if (!validId(dentistId) || !validWeekday(weekday)) {
    return { ok: false, message: "Invalid dentist or weekday." };
  }

  if (
    typeof enabled !== "boolean" ||
    (enabled &&
      (!validTime(opensAt) ||
        !validTime(closesAt) ||
        opensAt >= closesAt))
  ) {
    return {
      ok: false,
      message: "Choose valid opening and closing times.",
    };
  }

  const { supabase } = await requireOwner();

  const { data: existing, error: findError } = await supabase
    .from("working_hours")
    .select("id")
    .eq("dentist_id", dentistId)
    .eq("weekday", weekday)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (findError) {
    console.error("Find working hours failed:", findError.message);
    return { ok: false, message: "Could not load this day's schedule." };
  }

  if (!enabled) {
    const { error } = await supabase
      .from("working_hours")
      .delete()
      .eq("dentist_id", dentistId)
      .eq("weekday", weekday);

    if (error) {
      console.error("Delete working hours failed:", error.message);
      return { ok: false, message: "Could not close this day." };
    }
  } else if (existing) {
    const { error } = await supabase
      .from("working_hours")
      .update({
        opens_at: `${opensAt}:00`,
        closes_at: `${closesAt}:00`,
      })
      .eq("id", existing.id);

    if (error) {
      console.error("Update working hours failed:", error.message);
      return { ok: false, message: "Could not save working hours." };
    }
  } else {
    const { error } = await supabase.from("working_hours").insert({
      dentist_id: dentistId,
      weekday,
      opens_at: `${opensAt}:00`,
      closes_at: `${closesAt}:00`,
    });

    if (error) {
      console.error("Insert working hours failed:", error.message);
      return { ok: false, message: "Could not save working hours." };
    }
  }

  refreshAvailability();
  return { ok: true, message: "Working hours saved." };
}

export async function addScheduleBreak(input: {
  dentistId: string;
  weekday: number;
  startsAt: string;
  endsAt: string;
  label: string;
}) {
  const { dentistId, weekday, startsAt, endsAt } = input;
  const label = input.label.trim() || "Break";

  if (
    !validId(dentistId) ||
    !validWeekday(weekday) ||
    !validTime(startsAt) ||
    !validTime(endsAt) ||
    startsAt >= endsAt ||
    label.length > 60
  ) {
    return { ok: false, message: "Enter valid break details." };
  }

  const { supabase } = await requireOwner();

  const { error } = await supabase.from("schedule_breaks").insert({
    dentist_id: dentistId,
    weekday,
    starts_at: `${startsAt}:00`,
    ends_at: `${endsAt}:00`,
    label,
  });

  if (error) {
    console.error("Add schedule break failed:", error.message);
    return { ok: false, message: "Could not add this break." };
  }

  refreshAvailability();
  return { ok: true, message: "Break added successfully." };
}

export async function deleteScheduleBreak(id: string) {
  if (!validId(id)) {
    return { ok: false, message: "Invalid break." };
  }

  const { supabase } = await requireOwner();

  const { data, error } = await supabase
    .from("schedule_breaks")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    console.error("Delete schedule break failed:", error?.message);
    return { ok: false, message: "Could not delete this break." };
  }

  refreshAvailability();
  return { ok: true, message: "Break removed." };
}

export async function addBlockedDate(input: {
  dentistId: string;
  startsOn: string;
  endsOn: string;
  reason: string;
}) {
  const { dentistId, startsOn, endsOn } = input;
  const reason = input.reason.trim();

  if (
    (dentistId !== "all" && !validId(dentistId)) ||
    !validDate(startsOn) ||
    !validDate(endsOn) ||
    startsOn > endsOn ||
    reason.length > 150
  ) {
    return { ok: false, message: "Enter valid blocked-date details." };
  }

  const { supabase } = await requireOwner();

  const { error } = await supabase.from("blocked_dates").insert({
    dentist_id: dentistId === "all" ? null : dentistId,
    starts_on: startsOn,
    ends_on: endsOn,
    reason,
  });

  if (error) {
    console.error("Add blocked date failed:", error.message);
    return { ok: false, message: "Could not block these dates." };
  }

  refreshAvailability();
  return { ok: true, message: "Dates blocked successfully." };
}

export async function deleteBlockedDate(id: string) {
  if (!validId(id)) {
    return { ok: false, message: "Invalid blocked date." };
  }

  const { supabase } = await requireOwner();

  const { data, error } = await supabase
    .from("blocked_dates")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    console.error("Delete blocked date failed:", error?.message);
    return { ok: false, message: "Could not remove this closure." };
  }

  refreshAvailability();
  return { ok: true, message: "Blocked dates removed." };
}
