-- Early Flow runs 09:20-10:50. Only upcoming classes currently ending at 10:45 change.
update public.slots as s
set ends_at = (((s.starts_at at time zone 'Europe/London')::date + time '10:50') at time zone 'Europe/London'),
    updated_at = now()
from public.session_variants as v
where v.id = s.session_variant_id
  and v.name = 'Early Flow'
  and s.starts_at >= '2027-01-04 00:00 Europe/London'
  and (s.starts_at at time zone 'Europe/London')::time = '09:20'
  and (s.ends_at at time zone 'Europe/London')::time = '10:45';

-- Restore & Connect is Thursday 14 January 2027 at 7.30pm.
-- The event_slug keeps its original date because it is only an internal ID.
update public.restore_connect_events
set starts_at = '2027-01-14 19:30 Europe/London'
where event_slug = 'restore-connect-2027-01-15';
