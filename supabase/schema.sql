-- GovProjects Leads.io Schema v2.1
-- Based on PRD Section 6

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Leads Table
create table leads (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  source_id text unique not null,
  project_title text not null,
  agency text not null,
  sub_agency text,
  value numeric not null,
  contractor_name text not null,
  description text,
  location_state text,
  location_city text,
  award_date date not null,
  contact_info jsonb default '{}'::jsonb,
  contact_verified boolean default false,
  stock_ticker text,
  is_publicly_traded boolean default false,
  news_feed jsonb default '[]'::jsonb,
  tags text[] default '{}',
  project_type text,
  is_new boolean default true
);

-- 2. Users Table (Extends Supabase Auth)
create table users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  preferences jsonb default '{}'::jsonb
);

-- 3. Saved Leads Table
create table saved_leads (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade,
  lead_id uuid references leads(id) on delete cascade,
  notes text,
  created_at timestamptz default now(),
  unique(user_id, lead_id)
);

-- 4. Fetch Logs Table
create table fetch_logs (
  id uuid primary key default uuid_generate_v4(),
  started_at timestamptz not null default now(),
  status text not null,
  records_new integer default 0,
  errors jsonb default '[]'::jsonb
);

-- Row Level Security (RLS)

-- Leads: Public Read, Service Role Write
alter table leads enable row level security;
create policy "Leads are viewable by authenticated users"
  on leads for select
  to authenticated
  using (true);

-- Saved Leads: Private to User
alter table saved_leads enable row level security;
create policy "Users can manage their own saved leads"
  on saved_leads
  for all
  to authenticated
  using (auth.uid() = user_id);

-- Users: Private to User
alter table users enable row level security;
create policy "Users can view own profile"
  on users for select
  to authenticated
  using (auth.uid() = id);

create policy "Users can update own profile"
  on users for update
  to authenticated
  using (auth.uid() = id);

-- Indexes for Performance
create index leads_award_date_idx on leads(award_date desc);
create index leads_project_type_idx on leads(project_type);
create index leads_value_idx on leads(value);
create index saved_leads_user_id_idx on saved_leads(user_id);
