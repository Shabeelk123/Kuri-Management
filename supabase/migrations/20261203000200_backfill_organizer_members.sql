-- One-off backfill: add the organizer to Kuris created before the trigger
-- existed. Idempotent — skips Kuris where the organizer is already a member.
begin;

insert into public.members (kuri_id, name, phone, status, responded_at)
select k.id,
       coalesce(nullif(trim(u.raw_user_meta_data ->> 'name'), ''), 'Organizer'),
       coalesce(u.raw_user_meta_data ->> 'phone', split_part(u.email, '@', 1)),
       'accepted',
       now()
from public.kuris k
join auth.users u on u.id = k.organizer_id
where not exists (
  select 1
  from public.members m
  where m.kuri_id = k.id
    and m.phone = coalesce(u.raw_user_meta_data ->> 'phone', split_part(u.email, '@', 1))
);

commit;
