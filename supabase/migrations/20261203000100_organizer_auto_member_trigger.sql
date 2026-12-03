-- Every new Kuri automatically includes its organizer as an accepted member.
-- Runs inside the same transaction as the kuris insert, so a Kuri can never
-- exist without its organizer row.

create or replace function public.add_organizer_as_member()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  u_name  text;
  u_phone text;
begin
  select coalesce(nullif(trim(raw_user_meta_data ->> 'name'), ''), 'Organizer'),
         coalesce(raw_user_meta_data ->> 'phone', split_part(email, '@', 1))
    into u_name, u_phone
    from auth.users
   where id = new.organizer_id;

  insert into public.members (kuri_id, name, phone, status, responded_at)
  values (new.id, coalesce(u_name, 'Organizer'), coalesce(u_phone, ''), 'accepted', now());

  return new;
end;
$$;

drop trigger if exists trg_add_organizer_as_member on public.kuris;
create trigger trg_add_organizer_as_member
  after insert on public.kuris
  for each row execute function public.add_organizer_as_member();
