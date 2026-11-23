-- Rediseño "Plancha & Papel" (2026-11-23): the data behind three new features.

-- ---------------------------------------------------------------------------
-- 1. "Agotar" from the board: a product paused mid-service comes back by
--    itself the next morning. restore_at is when; the daily cron
--    (/api/cron/seguimiento, 09:00 Argentina) flips is_available back and
--    clears it. A manual toggle from the menu clears it too, so a product the
--    owner turned off on purpose never comes back on its own.
-- ---------------------------------------------------------------------------
alter table public.products add column if not exists restore_at timestamptz;

comment on column public.products.restore_at is
  'Set when a product is paused from the board ("agotar"). The daily cron restores is_available at or after this time. Null = not on a timer.';

create index if not exists products_restore_at_idx
  on public.products (restore_at)
  where restore_at is not null;

-- ---------------------------------------------------------------------------
-- 2. Cobros del mes (superadmin). VivoMenu charges each local by hand, by
--    transfer or cash. One row per payment received; "who still owes this
--    month" is derived from subscriptions + these rows.
-- ---------------------------------------------------------------------------
create table if not exists public.subscription_payments (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  -- First day of the month the payment covers (business-local), e.g. 2026-11-01.
  period date not null check (extract(day from period) = 1),
  amount_cents integer not null check (amount_cents > 0),
  method text not null check (method in ('transfer', 'cash', 'other')),
  paid_at timestamptz not null default now(),
  notes text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (business_id, period)
);

alter table public.subscription_payments enable row level security;

create policy subscription_payments_superadmin_all on public.subscription_payments
  for all to authenticated
  using (public.is_superadmin())
  with check (public.is_superadmin());

-- ---------------------------------------------------------------------------
-- 3. Fundadores: the first 5 locales pay a locked price for 12 months.
-- ---------------------------------------------------------------------------
alter table public.subscriptions add column if not exists is_founder boolean not null default false;
alter table public.subscriptions add column if not exists price_locked_until date;

comment on column public.subscriptions.is_founder is
  'One of the first 5 locales (plan 01-plan.md §8): $19.900 locked for 12 months.';
