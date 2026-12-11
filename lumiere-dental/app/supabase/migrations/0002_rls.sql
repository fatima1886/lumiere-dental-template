-- LUMIÈRE Dental: Row Level Security (run this SECOND)

-- "Is the person making this request the clinic owner?"
-- SECURITY DEFINER lets it look inside owner_profiles even though that table is locked.
create function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.owner_profiles where id = (select auth.uid())
  );
$$;

revoke all on function public.is_owner() from public, anon;
grant execute on function public.is_owner() to authenticated;

-- Turn RLS on for EVERY table. With no matching rule, access is denied.
alter table public.clinic_settings enable row level security;
alter table public.owner_profiles  enable row level security;
alter table public.treatments      enable row level security;
alter table public.patients        enable row level security;
alter table public.appointments    enable row level security;
alter table public.working_hours   enable row level security;
alter table public.schedule_breaks enable row level security;
alter table public.blocked_dates   enable row level security;
alter table public.inquiries       enable row level security;

-- ---------- Public: published treatments only ----------
create policy "Public can read published treatments"
  on public.treatments for select
  to anon, authenticated
  using (is_published);

-- ---------- Owner: full access to everything ----------
create policy "Owner manages treatments"
  on public.treatments for all to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));

create policy "Owner manages patients"
  on public.patients for all to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));

create policy "Owner manages appointments"
  on public.appointments for all to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));

create policy "Owner manages inquiries"
  on public.inquiries for all to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));

create policy "Owner manages clinic settings"
  on public.clinic_settings for all to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));

create policy "Owner manages working hours"
  on public.working_hours for all to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));

create policy "Owner manages breaks"
  on public.schedule_breaks for all to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));

create policy "Owner manages blocked dates"
  on public.blocked_dates for all to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));

-- ---------- Owner profile: you can only see and edit your OWN row ----------
-- There is deliberately no insert or delete rule. The first owner row is
-- created once, by you, in the SQL Editor.
create policy "Owner reads own profile"
  on public.owner_profiles for select to authenticated
  using (id = (select auth.uid()));

create policy "Owner updates own profile"
  on public.owner_profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- ---------- Table permissions (a second lock, in addition to RLS) ----------
revoke all on all tables in schema public from anon;
revoke all on all tables in schema public from authenticated;

grant select on public.treatments to anon;

grant select, insert, update, delete on
  public.treatments, public.patients, public.appointments, public.inquiries,
  public.clinic_settings, public.working_hours, public.schedule_breaks,
  public.blocked_dates
to authenticated;

grant select, update on public.owner_profiles to authenticated;