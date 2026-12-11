-- LUMIÈRE Dental: database schema (run this FIRST)

-- ---------- Status types ----------
create type public.appointment_status as enum
  ('pending', 'confirmed', 'completed', 'cancelled', 'no_show');

create type public.inquiry_status as enum
  ('new', 'contacted', 'follow_up', 'converted', 'closed');

-- ---------- Keeps updated_at current whenever a row changes ----------
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- Clinic settings (always exactly ONE row) ----------
create table public.clinic_settings (
  id boolean primary key default true check (id),  -- "check (id)" allows only one row
  clinic_name text not null default 'LUMIÈRE Dental',
  timezone text not null default 'America/Chicago', -- IANA name, e.g. America/New_York
  slot_interval_minutes integer not null default 30
    check (slot_interval_minutes between 5 and 240),
  booking_window_days integer not null default 60
    check (booking_window_days between 1 and 365),
  min_notice_hours integer not null default 12 check (min_notice_hours >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Owner profile (links to a Supabase login) ----------
create table public.owner_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Treatments ----------
create table public.treatments (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),       -- used in /treatments/[slug]
  name text not null check (char_length(name) between 2 and 120),
  short_description text not null default '',
  intro text not null default '',
  image_path text,
  duration_minutes integer not null check (duration_minutes between 5 and 480),
  reasons text[] not null default '{}',
  procedure_steps text[] not null default '{}',
  benefits text[] not null default '{}',
  considerations text[] not null default '{}',
  faqs jsonb not null default '[]' check (jsonb_typeof(faqs) = 'array'),
  is_published boolean not null default false,        -- only published ones are public
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Patients (kept deliberately minimal) ----------
create table public.patients (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 254),
  phone text check (char_length(phone) <= 30),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Appointments ----------
create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients (id) on delete restrict,
  treatment_id uuid not null references public.treatments (id) on delete restrict,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status public.appointment_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint appointments_ends_after_start check (ends_at > starts_at),

  -- THE DOUBLE-BOOKING GUARD:
  -- two appointments whose time ranges overlap cannot both be active.
  -- Cancelled and no-show appointments are ignored, so their time frees up.
  constraint appointments_no_overlap
    exclude using gist (tstzrange(starts_at, ends_at, '[)') with &&)
    where (status not in ('cancelled', 'no_show'))
);

-- ---------- Schedule: weekly working hours ----------
-- weekday: 0 = Sunday ... 6 = Saturday (same as JavaScript's getDay()).
-- Times are LOCAL clinic time. A day with no row means the clinic is closed.
create table public.working_hours (
  id uuid primary key default gen_random_uuid(),
  weekday smallint not null check (weekday between 0 and 6),
  opens_at time not null,
  closes_at time not null,
  created_at timestamptz not null default now(),
  constraint working_hours_valid check (closes_at > opens_at)
);

-- ---------- Schedule: recurring breaks (for example lunch) ----------
create table public.schedule_breaks (
  id uuid primary key default gen_random_uuid(),
  weekday smallint not null check (weekday between 0 and 6),
  starts_at time not null,
  ends_at time not null,
  label text not null default 'Break',
  created_at timestamptz not null default now(),
  constraint schedule_breaks_valid check (ends_at > starts_at)
);

-- ---------- Schedule: closed dates (holidays, vacations) ----------
create table public.blocked_dates (
  id uuid primary key default gen_random_uuid(),
  starts_on date not null,
  ends_on date not null,
  reason text not null default '',
  created_at timestamptz not null default now(),
  constraint blocked_dates_valid check (ends_on >= starts_on)
);

-- ---------- Inquiries / leads (separate from appointments) ----------
create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 254),
  phone text check (char_length(phone) <= 30),
  subject text not null check (char_length(subject) between 3 and 150),
  message text not null check (char_length(message) between 10 and 1000),
  status public.inquiry_status not null default 'new',
  owner_note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Indexes for the lookups the dashboard will do ----------
create index treatments_published_idx on public.treatments (is_published, sort_order);
create index patients_email_idx on public.patients (lower(email));
create index appointments_starts_at_idx on public.appointments (starts_at);
create index appointments_patient_idx on public.appointments (patient_id);
create index appointments_treatment_idx on public.appointments (treatment_id);
create index inquiries_status_idx on public.inquiries (status, created_at desc);

-- ---------- updated_at triggers ----------
create trigger set_updated_at before update on public.clinic_settings
  for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.owner_profiles
  for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.treatments
  for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.patients
  for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.appointments
  for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.inquiries
  for each row execute function public.set_updated_at();