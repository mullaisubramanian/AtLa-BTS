-- Business Studio: problem statements from businesses
create table if not exists public.business_problems (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  company text not null check (char_length(company) between 1 and 200),
  contact_name text not null check (char_length(contact_name) between 1 and 120),
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  area text not null check (area in ('Sales','Marketing','AI adoption','Automation','New system rollout','Something else')),
  description text check (char_length(description) <= 3000),
  status text not null default 'new' check (status in ('new','contacted','scoping','won','lost')),
  notes text
);
alter table public.business_problems enable row level security;

create policy "public can submit problems" on public.business_problems
  for insert to anon, authenticated
  with check (status = 'new' and notes is null);
create policy "staff can read problems" on public.business_problems
  for select to authenticated using (public.is_staff());
create policy "staff can update problems" on public.business_problems
  for update to authenticated using (public.is_staff()) with check (public.is_staff());

-- Career Studio: interest in the free simulation / entrance test
create table if not exists public.career_interest (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null check (char_length(full_name) between 1 and 120),
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  email text check (email is null or email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  track text not null check (track in ('executive','fresher','not_sure')),
  interest text not null check (interest in ('simulation','entrance_test')),
  status text not null default 'new' check (status in ('new','contacted','enrolled','closed'))
);
alter table public.career_interest enable row level security;

create policy "public can register interest" on public.career_interest
  for insert to anon, authenticated with check (status = 'new');
create policy "staff can read interest" on public.career_interest
  for select to authenticated using (public.is_staff());
create policy "staff can update interest" on public.career_interest
  for update to authenticated using (public.is_staff()) with check (public.is_staff());
