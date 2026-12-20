-- Only the server function can reserve an inference. Never store prompts.
create table public.mentor_quota (
  id text primary key,
  day date not null,
  calls integer not null
);
alter table public.mentor_quota enable row level security;
revoke all on public.mentor_quota from public, anon, authenticated;
create function public.reserve_mentor(player uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare reserved text;
begin
 if player is null then return false; end if;
 delete from public.mentor_quota where day < current_date;
 insert into public.mentor_quota as q values (player::text,current_date,1)
 on conflict(id) do update set calls=q.calls+1 where q.calls<12 returning id into reserved;
 if reserved is null then return false; end if;
 insert into public.mentor_quota as q values ('all',current_date,1)
 on conflict(id) do update set calls=q.calls+1 where q.calls<200 returning id into reserved;
 return reserved is not null;
end $$;
revoke all on function public.reserve_mentor(uuid) from public,anon,authenticated;
grant execute on function public.reserve_mentor(uuid) to service_role;
