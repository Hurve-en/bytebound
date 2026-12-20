alter table public.mentor_quota
  add column recent timestamptz[] not null default '{}';

create or replace function public.reserve_mentor(player uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  now_at timestamptz;
  counter public.mentor_quota%rowtype;
  active timestamptz[];
begin
  if player is null then return false; end if;
  insert into public.mentor_quota (id, day, calls)
    values ('all', current_date, 0) on conflict do nothing;
  perform 1 from public.mentor_quota where id = 'all' for update;
  now_at := clock_timestamp();
  delete from public.mentor_quota
    where id <> 'all' and day < current_date
      and not exists (select 1 from unnest(recent) t where t > now_at - interval '60 seconds');
  for counter in select * from public.mentor_quota where id in ('all', player::text)
  loop
    if counter.day = current_date and
       counter.calls >= (case when counter.id = 'all' then 200 else 12 end)
    then return false; end if;
    select array(select t from unnest(counter.recent) t
      where t > now_at - interval '60 seconds') into active;
    if cardinality(active) >= (case when counter.id = 'all' then 20 else 4 end)
    then return false; end if;
  end loop;
  insert into public.mentor_quota as q (id, day, calls, recent)
    values ('all', current_date, 1, array[now_at]),
           (player::text, current_date, 1, array[now_at])
    on conflict (id) do update set
      day = current_date,
      calls = case when q.day = current_date then q.calls + 1 else 1 end,
      recent = array(select t from unnest(q.recent) t
        where t > now_at - interval '60 seconds') || array[now_at];
  return true;
end $$;
revoke all on function public.reserve_mentor(uuid) from public, anon, authenticated;
grant execute on function public.reserve_mentor(uuid) to service_role;
