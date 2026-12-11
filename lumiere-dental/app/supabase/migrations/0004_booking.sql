-- LUMIÈRE Dental: real booking logic (run this FOURTH)
--
-- Three functions, all callable ONLY by our server (the secret key):
--   get_available_slots  - free start times for one treatment on one date
--   get_available_dates  - which dates in a range have at least one free slot
--   create_booking       - atomically validates and saves an appointment
--
-- The final protection against double bookings is NOT these functions but the
-- appointments_no_overlap constraint from 0001. These functions make the
-- experience friendly; the constraint makes it impossible to break.

-- ---------------------------------------------------------------------------
-- 1. Free start times for a treatment on a clinic-local date
-- ---------------------------------------------------------------------------
create or replace function public.get_available_slots(p_slug text, p_date date)
returns table (slot timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  s public.clinic_settings%rowtype;
  v_duration integer;
  v_today date;
  v_dow integer;
begin
  select * into s from public.clinic_settings limit 1;
  if not found then
    return;
  end if;

  select t.duration_minutes into v_duration
  from public.treatments t
  where t.slug = p_slug and t.is_published;
  if not found then
    return; -- unknown or unpublished treatment: no slots
  end if;

  -- "Today" and the weekday are measured in the CLINIC's timezone.
  v_today := (now() at time zone s.timezone)::date;
  if p_date < v_today or p_date > v_today + s.booking_window_days then
    return;
  end if;

  if exists (
    select 1 from public.blocked_dates b
    where p_date between b.starts_on and b.ends_on
  ) then
    return;
  end if;

  v_dow := extract(dow from p_date)::integer;

  return query
  with candidates as (
    -- every start time on the slot grid where the WHOLE treatment fits before closing
    select
      g.local_start,
      g.local_start + make_interval(mins => v_duration) as local_end
    from public.working_hours wh
    cross join lateral generate_series(
      p_date + wh.opens_at,
      p_date + wh.closes_at - make_interval(mins => v_duration),
      make_interval(mins => s.slot_interval_minutes)
    ) as g(local_start)
    where wh.weekday = v_dow
  )
  select (c.local_start at time zone s.timezone) as slot
  from candidates c
  where
    -- enough notice
    (c.local_start at time zone s.timezone) >= now() + make_interval(hours => s.min_notice_hours)
    -- does not touch a break
    and not exists (
      select 1 from public.schedule_breaks br
      where br.weekday = v_dow
        and p_date + br.starts_at < c.local_end
        and p_date + br.ends_at > c.local_start
    )
    -- does not overlap an active appointment
    and not exists (
      select 1 from public.appointments a
      where a.status not in ('cancelled', 'no_show')
        and tstzrange(a.starts_at, a.ends_at, '[)') &&
            tstzrange(
              (c.local_start at time zone s.timezone),
              (c.local_end at time zone s.timezone),
              '[)'
            )
    )
  order by 1;
end;
$$;

-- ---------------------------------------------------------------------------
-- 2. Dates in a range that have at least one free slot (max 62 days at once)
-- ---------------------------------------------------------------------------
create or replace function public.get_available_dates(p_slug text, p_from date, p_to date)
returns table (day date)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_to date := least(p_to, p_from + 62);
begin
  return query
  select (p_from + n)
  from generate_series(0, v_to - p_from) as n
  where exists (select 1 from public.get_available_slots(p_slug, p_from + n));
end;
$$;

-- ---------------------------------------------------------------------------
-- 3. Create a booking, atomically
-- Returns JSON: {"status": "ok" | "slot_unavailable" | "treatment_unavailable"
--                         | "too_many_bookings", ...details when ok}
-- ---------------------------------------------------------------------------
create or replace function public.create_booking(
  p_slug text,
  p_slot timestamptz,
  p_name text,
  p_email text,
  p_phone text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.clinic_settings%rowtype;
  t_id uuid;
  t_name text;
  t_duration integer;
  v_email text := lower(btrim(p_email));
  v_patient uuid;
  v_appointment uuid;
  v_end timestamptz;
begin
  select * into s from public.clinic_settings limit 1;
  if not found then
    return jsonb_build_object('status', 'treatment_unavailable');
  end if;

  select t.id, t.name, t.duration_minutes into t_id, t_name, t_duration
  from public.treatments t
  where t.slug = p_slug and t.is_published;
  if not found then
    return jsonb_build_object('status', 'treatment_unavailable');
  end if;

  -- One booking attempt per email at a time (avoids duplicate patient rows).
  perform pg_advisory_xact_lock(hashtext(v_email));

  -- A repeated request for the same booking (for example a network retry) is not an error.
  select a.id, a.ends_at into v_appointment, v_end
  from public.appointments a
  join public.patients p on p.id = a.patient_id
  where lower(p.email) = v_email
    and a.treatment_id = t_id
    and a.starts_at = p_slot
    and a.status in ('pending', 'confirmed')
  limit 1;
  if found then
    return jsonb_build_object(
      'status', 'ok', 'appointment_id', v_appointment, 'treatment_name', t_name,
      'starts_at', p_slot, 'ends_at', v_end, 'timezone', s.timezone, 'appointment_status', 'pending'
    );
  end if;

  -- The requested time must be one of the genuinely available slots.
  -- This re-checks working hours, breaks, blocked dates, notice and existing bookings.
  if not exists (
    select 1
    from public.get_available_slots(p_slug, (p_slot at time zone s.timezone)::date) g
    where g.slot = p_slot
  ) then
    return jsonb_build_object('status', 'slot_unavailable');
  end if;

  -- Limit how many upcoming bookings one email can hold (stops someone reserving every slot).
  if (
    select count(*)
    from public.appointments a
    join public.patients p on p.id = a.patient_id
    where lower(p.email) = v_email
      and a.starts_at > now()
      and a.status in ('pending', 'confirmed')
  ) >= 3 then
    return jsonb_build_object('status', 'too_many_bookings');
  end if;

  v_end := p_slot + make_interval(mins => t_duration);

  begin
    -- Reuse an existing patient with this email. Never overwrite their details.
    select p.id into v_patient
    from public.patients p
    where lower(p.email) = v_email
    order by p.created_at
    limit 1;

    if v_patient is null then
      insert into public.patients (full_name, email, phone)
      values (btrim(p_name), v_email, nullif(btrim(p_phone), ''))
      returning id into v_patient;
    end if;

    insert into public.appointments (patient_id, treatment_id, starts_at, ends_at, status)
    values (v_patient, t_id, p_slot, v_end, 'pending')
    returning id into v_appointment;
  exception
    when exclusion_violation then
      -- Someone else took an overlapping time at the same instant.
      -- Everything in this block (including a new patient row) is rolled back.
      return jsonb_build_object('status', 'slot_unavailable');
  end;

  return jsonb_build_object(
    'status', 'ok', 'appointment_id', v_appointment, 'treatment_name', t_name,
    'starts_at', p_slot, 'ends_at', v_end, 'timezone', s.timezone, 'appointment_status', 'pending'
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- Permissions: ONLY the server (secret key) may call these.
-- Visitors and logged-in users calling the API directly are refused.
-- ---------------------------------------------------------------------------
revoke all on function public.get_available_slots(text, date) from public, anon, authenticated;
revoke all on function public.get_available_dates(text, date, date) from public, anon, authenticated;
revoke all on function public.create_booking(text, timestamptz, text, text, text) from public, anon, authenticated;

grant execute on function public.get_available_slots(text, date) to service_role;
grant execute on function public.get_available_dates(text, date, date) to service_role;
grant execute on function public.create_booking(text, timestamptz, text, text, text) to service_role;