-- Daily Plans: main table
create table if not exists daily_plans (
  id uuid primary key default gen_random_uuid(),

  date date not null unique,

  day_type text not null default 'normal'
    check (day_type in ('normal', 'business_trip', 'personal', 'important', 'holiday')),

  work_start time,
  commute_offset_minutes integer not null default 40,

  lunch_menu text,
  dinner_menu text,

  exercise_time time,
  exercise_memo text,

  main_event text,
  memo text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Index for date lookups
create index if not exists daily_plans_date_idx on daily_plans(date);

-- Row Level Security (disable for single-user app using service role key)
alter table daily_plans enable row level security;

-- Allow all operations (app authenticates at the session level, not DB level)
create policy "allow all" on daily_plans for all using (true) with check (true);

-- Future: multiple events per day
-- create table if not exists day_events (
--   id uuid primary key default gen_random_uuid(),
--   date date not null,
--   title text not null,
--   start_time time,
--   end_time time,
--   event_type text default 'general',
--   memo text,
--   created_at timestamptz not null default now()
-- );
