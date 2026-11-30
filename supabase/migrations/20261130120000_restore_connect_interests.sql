create table public.restore_connect_interests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null check (char_length(trim(full_name)) between 1 and 150),
  email text not null check (char_length(trim(email)) between 3 and 254),
  phone text not null check (char_length(trim(phone)) between 6 and 40),
  notes text check (notes is null or char_length(notes) <= 1000),
  consented_at timestamptz not null default now()
);

create index restore_connect_interests_created_idx
  on public.restore_connect_interests (created_at desc);

alter table public.restore_connect_interests enable row level security;
revoke all on public.restore_connect_interests from anon, authenticated;
grant select, insert on public.restore_connect_interests to service_role;
