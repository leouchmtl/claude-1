-- KlavioPro – Supabase Schema
-- Run this in your Supabase SQL editor

-- ─────────────────────────────────────────────
-- Extensions
-- ─────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ─────────────────────────────────────────────
-- ENUM: prospect status
-- ─────────────────────────────────────────────
create type prospect_status as enum (
  'a_contacter',
  'relance_j5',
  'relance_j12',
  'relance_j21',
  'relance_j35',
  'relance_j60',
  'client',
  'refus',
  'sans_besoin'
);

-- ─────────────────────────────────────────────
-- ENUM: CRM gap detected
-- ─────────────────────────────────────────────
create type crm_gap as enum (
  'pas_de_welcome_flow',
  'pas_de_formulaire_inscription',
  'pas_de_flow_abandon_panier',
  'pas_de_flow_post_achat',
  'pas_de_segmentation',
  'taux_ouverture_faibles'
);

-- ─────────────────────────────────────────────
-- TABLE: users (extends Supabase auth.users)
-- ─────────────────────────────────────────────
create table public.users (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text not null,
  plan        text not null default 'free' check (plan in ('free', 'pro', 'agency')),
  created_at  timestamptz not null default now()
);

alter table public.users enable row level security;

create policy "Users can view own profile"
  on public.users for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.users for update
  using (auth.uid() = id);

-- Automatically create user row on sign-up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.users (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─────────────────────────────────────────────
-- TABLE: prospects
-- ─────────────────────────────────────────────
create table public.prospects (
  id                  uuid primary key default uuid_generate_v4(),
  user_id             uuid not null references public.users(id) on delete cascade,
  brand               text not null,
  contact_name        text,
  email               text,
  website             text,
  linkedin_url        text,
  gap                 crm_gap,
  status              prospect_status not null default 'a_contacter',
  notes               text,
  last_contact_date   date,
  next_followup_date  date,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

alter table public.prospects enable row level security;

create policy "Users can manage own prospects"
  on public.prospects for all
  using (auth.uid() = user_id);

create index prospects_user_id_idx on public.prospects(user_id);
create index prospects_status_idx on public.prospects(status);
create index prospects_next_followup_idx on public.prospects(next_followup_date);

-- Auto-update updated_at
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger prospects_updated_at
  before update on public.prospects
  for each row execute procedure public.set_updated_at();

-- ─────────────────────────────────────────────
-- Relance delay helper (days per status)
-- ─────────────────────────────────────────────
-- Called after status change to compute next_followup_date
create or replace function public.compute_next_followup(
  p_status prospect_status,
  p_base_date date default current_date
) returns date language plpgsql as $$
begin
  return case p_status
    when 'a_contacter'   then p_base_date
    when 'relance_j5'    then p_base_date + interval '5 days'
    when 'relance_j12'   then p_base_date + interval '12 days'
    when 'relance_j21'   then p_base_date + interval '21 days'
    when 'relance_j35'   then p_base_date + interval '35 days'
    when 'relance_j60'   then p_base_date + interval '60 days'
    else null  -- client / refus / sans_besoin → no follow-up
  end;
end;
$$;

-- ─────────────────────────────────────────────
-- TABLE: email_variants
-- ─────────────────────────────────────────────
create table public.email_variants (
  id              uuid primary key default uuid_generate_v4(),
  user_id         uuid not null references public.users(id) on delete cascade,
  prospect_id     uuid references public.prospects(id) on delete set null,
  variant_number  smallint not null check (variant_number between 1 and 6),
  brand           text not null,
  contact_name    text,
  gap             crm_gap,
  content         text not null,
  subject         text,
  created_at      timestamptz not null default now()
);

alter table public.email_variants enable row level security;

create policy "Users can manage own email variants"
  on public.email_variants for all
  using (auth.uid() = user_id);

create index email_variants_user_id_idx on public.email_variants(user_id);
create index email_variants_prospect_id_idx on public.email_variants(prospect_id);

-- ─────────────────────────────────────────────
-- TABLE: kpis
-- ─────────────────────────────────────────────
create table public.kpis (
  id                uuid primary key default uuid_generate_v4(),
  user_id           uuid not null references public.users(id) on delete cascade,
  month             date not null,  -- first day of the month e.g. 2024-03-01
  emails_sent       integer not null default 0,
  open_rate         numeric(5,2),   -- percentage 0–100
  reply_rate        numeric(5,2),
  conversion_rate   numeric(5,2),
  revenue_pipeline  numeric(12,2) default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  unique (user_id, month)
);

alter table public.kpis enable row level security;

create policy "Users can manage own KPIs"
  on public.kpis for all
  using (auth.uid() = user_id);

create trigger kpis_updated_at
  before update on public.kpis
  for each row execute procedure public.set_updated_at();

-- ─────────────────────────────────────────────
-- VIEWS
-- ─────────────────────────────────────────────

-- Prospects due today or overdue
create or replace view public.prospects_due_today as
select *
from public.prospects
where
  next_followup_date <= current_date
  and status not in ('client', 'refus', 'sans_besoin');
