create table public.player_saves (
 user_id uuid primary key references auth.users(id) on delete cascade,
 revision integer not null check (revision > 0),
 payload jsonb not null,
 updated_at timestamptz not null default now()
);
create table public.attempts (
 user_id uuid not null references auth.users(id) on delete cascade,
 id uuid not null,
 exercise text not null check(length(exercise) between 1 and 128),
 version integer not null,
 variant text not null check(length(variant)<=64),
 passed boolean not null,
 occurred_at timestamptz not null,
 primary key(user_id,id)
);
alter table public.player_saves enable row level security;
alter table public.attempts enable row level security;
revoke all on public.player_saves, public.attempts from public,anon,authenticated;
grant select on public.player_saves, public.attempts to authenticated;
create policy own_saves on public.player_saves for select to authenticated using (user_id=(select auth.uid()));
create policy own_attempts on public.attempts for select to authenticated using (user_id=(select auth.uid()));

-- Compare revisions under the row lock. A stale writer cannot overwrite another device.
create function public.sync_progress(expected_revision integer, snapshot jsonb, expected_player uuid)
returns integer language plpgsql security definer set search_path='' as $$
declare player uuid := auth.uid(); saved integer;
begin
 if player is null or player is distinct from expected_player or (snapshot->>'version') is distinct from '2'
 or jsonb_typeof(snapshot->'done') is distinct from 'object'
 or octet_length(snapshot::text)>64000000 then raise exception 'Invalid save'; end if;
 if expected_revision=0 then
  insert into public.player_saves(user_id,revision,payload) values(player,1,snapshot)
  on conflict do nothing returning revision into saved;
 else
  update public.player_saves set revision=revision+1,payload=snapshot,updated_at=now()
  where user_id=player and revision=expected_revision returning revision into saved;
 end if;
 return coalesce(saved,0);
end $$;
create function public.record_attempts(batch jsonb, expected_player uuid)
returns void language plpgsql security definer set search_path='' as $$
declare player uuid := auth.uid();
begin
 if player is null or player is distinct from expected_player or jsonb_array_length(batch)>100 then raise exception 'Invalid batch'; end if;
 insert into public.attempts
 select player,a.* from jsonb_to_recordset(batch) as a(id uuid,exercise text, version integer,variant text,passed boolean,occurred_at timestamptz)
 on conflict do nothing;
end $$;
revoke all on function public.sync_progress(integer,jsonb,uuid), public.record_attempts(jsonb,uuid) from public,anon;
grant execute on function public.sync_progress(integer,jsonb,uuid), public.record_attempts(jsonb,uuid) to authenticated;
