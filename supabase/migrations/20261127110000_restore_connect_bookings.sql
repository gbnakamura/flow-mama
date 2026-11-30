create table public.restore_connect_events (
  event_slug text primary key check (event_slug = 'restore-connect-2027-01-15'),
  starts_at timestamptz not null,
  capacity integer not null check (capacity = 14)
);

insert into public.restore_connect_events (event_slug, starts_at, capacity)
values ('restore-connect-2027-01-15', '2027-01-15 19:00:00 Europe/London', 14);

create table public.restore_connect_bookings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  event_slug text not null references public.restore_connect_events(event_slug),
  full_name text check (full_name is null or char_length(trim(full_name)) between 1 and 150),
  email text check (email is null or char_length(trim(email)) between 3 and 254),
  phone text check (phone is null or char_length(trim(phone)) between 3 and 40),
  total_pence integer not null default 2000 check (total_pence = 2000),
  refunded_pence integer not null default 0 check (refunded_pence >= 0 and refunded_pence <= total_pence),
  status text not null default 'checkout_pending'
    check (status in ('checkout_pending', 'paid', 'partially_refunded', 'refunded', 'checkout_failed')),
  checkout_expires_at timestamptz,
  stripe_checkout_session_id text unique,
  stripe_payment_intent_id text unique,
  constraint restore_connect_paid_contact_required check (
    status in ('checkout_pending', 'checkout_failed') or
    (full_name is not null and email is not null and phone is not null and stripe_payment_intent_id is not null)
  )
);

create index restore_connect_bookings_event_created_idx
  on public.restore_connect_bookings (event_slug, created_at desc);

alter table public.restore_connect_events enable row level security;
alter table public.restore_connect_bookings enable row level security;
revoke all on public.restore_connect_events from anon, authenticated;
revoke all on public.restore_connect_bookings from anon, authenticated;
grant select, insert, update on public.restore_connect_bookings to service_role;
grant select on public.restore_connect_events to service_role;

create or replace function public.reserve_restore_connect_ticket()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_event public.restore_connect_events%rowtype;
  v_cutoff timestamptz;
  v_open_until timestamptz;
  v_count integer;
  v_booking_id uuid;
begin
  select * into v_event
  from public.restore_connect_events
  where event_slug = 'restore-connect-2027-01-15'
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'unavailable');
  end if;

  v_cutoff := v_event.starts_at - interval '5 hours';
  -- Stripe requires Checkout Sessions to stay open for at least 30 minutes.
  -- Stop creating sessions 30 minutes before the event's five-hour cutoff.
  v_open_until := v_cutoff - interval '31 minutes';
  if now() >= v_open_until then
    return jsonb_build_object('ok', false, 'reason', 'closed', 'cutoff', v_cutoff);
  end if;

  select count(*) into v_count
  from public.restore_connect_bookings
  where event_slug = v_event.event_slug
    and (status in ('paid', 'partially_refunded') or
      (status = 'checkout_pending' and checkout_expires_at > now()));

  if v_count >= v_event.capacity then
    return jsonb_build_object('ok', false, 'reason', 'full', 'capacity', v_event.capacity);
  end if;

  insert into public.restore_connect_bookings (event_slug, checkout_expires_at)
  values (v_event.event_slug, least(v_cutoff, now() + interval '24 hours'))
  returning id into v_booking_id;

  return jsonb_build_object('ok', true, 'booking_id', v_booking_id, 'cutoff', v_cutoff);
end;
$$;

revoke all on function public.reserve_restore_connect_ticket() from public, anon, authenticated;
grant execute on function public.reserve_restore_connect_ticket() to service_role;
