-- LUMIÈRE Dental: appointment email log (run this SIXTH)

create table public.appointment_emails (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid not null references public.appointments (id) on delete cascade,
  kind text not null check (kind in ('confirmation')),
  status text not null default 'sending'
    check (status in ('sending', 'sent', 'failed')),
  attempts integer not null default 1 check (attempts >= 1),
  provider_message_id text,
  last_error text check (char_length(last_error) <= 300),
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- THE DUPLICATE GUARD: only one confirmation email row per appointment.
  constraint appointment_emails_one_per_kind unique (appointment_id, kind)
);

create trigger set_updated_at before update on public.appointment_emails
  for each row execute function public.set_updated_at();

alter table public.appointment_emails enable row level security;

create policy "Owner manages appointment emails"
  on public.appointment_emails for all to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));

revoke all on public.appointment_emails from anon, authenticated;
grant select, insert, update on public.appointment_emails to authenticated;

notify pgrst, 'reload schema';