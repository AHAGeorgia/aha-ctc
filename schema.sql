-- Run this in your Supabase SQL editor (one time setup)
-- Go to: https://supabase.com → your project → SQL Editor → New query → paste this → Run

-- Deals table
create table if not exists deals (
  id uuid default gen_random_uuid() primary key,
  created_at timestamptz default now(),
  address text not null,
  stage integer not null default 2,
  seller_name text,
  seller_phone text,
  seller_email text,
  price text,
  sale_date date,
  title_company text,
  attorney text,
  lender text,
  notes text
);

-- Checklist completion states (per deal, per item)
create table if not exists check_states (
  key text primary key,
  checked boolean default false,
  updated_at timestamptz default now()
);

-- Skip trace research records
create table if not exists skip_traces (
  id uuid default gen_random_uuid() primary key,
  created_at timestamptz default now(),
  address text not null,
  owner_name text,
  phone1 text,
  phone2 text,
  email text,
  leads text,
  status text default 'in_progress'
);

-- Enable Row Level Security but allow all (team internal tool, no auth needed)
alter table deals enable row level security;
alter table check_states enable row level security;
alter table skip_traces enable row level security;

create policy "allow all" on deals for all using (true) with check (true);
create policy "allow all" on check_states for all using (true) with check (true);
create policy "allow all" on skip_traces for all using (true) with check (true);
