-- Accounts, Aura ranking and match history of Brainrot Legends. Safe to run again.
-- Players sign up with a user name, a password and an e-mail (kept by Supabase Auth, never shown to anyone else).
-- Nobody can write to these tables from the site: only the match server, which holds the secret, calls finish_match.
create extension if not exists pgcrypto with schema extensions;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists public.players (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (name ~ '^[A-Za-z0-9_]{3,16}$'),
  aura int not null default 0 check (aura >= 0), best int not null default 0,
  wins int not null default 0, losses int not null default 0, mvps int not null default 0,
  kills int not null default 0, deaths int not null default 0, assists int not null default 0,
  streak int not null default 0, created_at timestamptz not null default now(), played_at timestamptz
);
create unique index if not exists players_name on public.players (lower(name));
create index if not exists players_rank on public.players (aura desc, wins desc, created_at);
create table if not exists public.matches (id uuid primary key, ended_at timestamptz not null default now(), seconds int not null, winner int not null, humans int not null);
create table if not exists public.match_players (
  match_id uuid not null references public.matches (id) on delete cascade, player_id uuid not null references public.players (id) on delete cascade,
  hero text not null, team int not null, won boolean not null, gone boolean not null default false, mvp boolean not null default false,
  kills int not null, deaths int not null, assists int not null, delta int not null, primary key (match_id, player_id)
);
create index if not exists match_players_player on public.match_players (player_id);
alter table public.players enable row level security; alter table public.matches enable row level security; alter table public.match_players enable row level security;
revoke all on public.players, public.matches, public.match_players from anon, authenticated;

create table if not exists private.keys (name text primary key, hash text not null);
create table if not exists private.tries (name text not null, at timestamptz not null default now());
create index if not exists tries_name on private.tries (name, at);

create or replace function private.clean_name(p text) returns boolean language sql immutable set search_path = '' as $$
  select p ~ '^[A-Za-z0-9_]{3,16}$' and not (translate(lower(p), '013457_', 'oieast') ~ '(caralho|buceta|viado|puta|porra|foder|nazi|hitler|estupr|nigg|fuck|cunt|rape|admin|moderador|suporte)')
$$;

-- A profile is born with the account
create or replace function private.new_player() returns trigger language plpgsql security definer set search_path = '' as $$
declare n text := new.raw_user_meta_data ->> 'name';
begin
  if n is null or not private.clean_name(n) then raise exception 'bad name'; end if;
  insert into public.players (id, name) values (new.id, n); return new;
end $$;
drop trigger if exists new_player on auth.users;
create trigger new_player after insert on auth.users for each row execute function private.new_player();

-- '' when the name can be used
create or replace function public.name_problem(p_name text) returns text language sql stable security definer set search_path = '' as $$
  select case when p_name !~ '^[A-Za-z0-9_]{3,16}$' then 'Use de 3 a 16 letras, números ou sublinhado (_), sem espaço nem acento' when not private.clean_name(p_name) then 'Escolha outro nome'
    when exists (select 1 from public.players where lower(name) = lower(p_name)) then 'Esse nome já tem dono' else '' end
$$;

-- Signing in by user name: gives the e-mail back only to someone who already has the password. Ten tries every ten minutes per name.
create or replace function public.login_email(p_name text, p_pass text) returns text language plpgsql security definer set search_path = '' as $$
declare r record; n text := lower(left(p_name, 40));
begin
  delete from private.tries where at < now() - interval '10 minutes';
  if (select count(*) from private.tries where name = n) >= 10 then raise exception 'wait' using errcode = 'P0001'; end if;
  select u.email, u.encrypted_password as pw into r from public.players p join auth.users u on u.id = p.id where lower(p.name) = n;
  if r.email is not null and r.pw = extensions.crypt(p_pass, r.pw) then delete from private.tries where name = n; return r.email; end if;
  insert into private.tries (name) values (n); return null;
end $$;

create or replace function private.place(p public.players) returns bigint language sql stable set search_path = '' as $$
  select 1 + count(*) from public.players o where o.wins + o.losses > 0 and (o.aura, o.wins, p.created_at) > (p.aura, p.wins, o.created_at)
$$;
create or replace function private.card(p public.players) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', p.id, 'name', p.name, 'aura', p.aura, 'best', p.best, 'wins', p.wins, 'losses', p.losses, 'mvps', p.mvps, 'kills', p.kills, 'deaths', p.deaths, 'assists', p.assists, 'streak', p.streak,
    'hero', (select m.hero from public.match_players m where m.player_id = p.id group by m.hero order by count(*) desc, m.hero limit 1))
$$;
-- The hundred with most Aura, among those who have played
create or replace function public.ranking() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(private.card(p) - 'id' order by p.aura desc, p.wins desc, p.created_at), '[]') from (select * from public.players where wins + losses > 0 order by aura desc, wins desc, created_at limit 100) p
$$;
create or replace function public.me() returns jsonb language sql stable security definer set search_path = '' as $$
  select private.card(p) || jsonb_build_object('place', case when p.wins + p.losses > 0 then private.place(p) end) from public.players p where p.id = auth.uid()
$$;
create or replace function public.delete_me() returns void language plpgsql security definer set search_path = '' as $$
begin if auth.uid() is null then raise exception 'not signed in'; end if; delete from auth.users where id = auth.uid(); end $$;

-- Called by the match server only. rows: [{id, hero, team, won, gone, mvp, k, d, a, delta}]. Counting a match twice is impossible.
create or replace function public.finish_match(p_secret text, p_id uuid, p_seconds int, p_winner int, p_rows jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare r jsonb; out jsonb := '{}'; v int;
begin
  if not exists (select 1 from private.keys where name = 'server' and hash = encode(extensions.digest(p_secret, 'sha256'), 'hex')) then raise exception 'not allowed' using errcode = '42501'; end if;
  insert into public.matches (id, seconds, winner, humans) values (p_id, p_seconds, p_winner, jsonb_array_length(p_rows)) on conflict do nothing;
  if found then
    for r in select * from jsonb_array_elements(p_rows) order by value ->> 'id' loop
      update public.players set aura = greatest(0, aura + (r ->> 'delta')::int), best = greatest(best, aura + (r ->> 'delta')::int), wins = wins + (r ->> 'won')::boolean::int, losses = losses + (not (r ->> 'won')::boolean)::int,
        mvps = mvps + (r ->> 'mvp')::boolean::int, kills = kills + (r ->> 'k')::int, deaths = deaths + (r ->> 'd')::int, assists = assists + (r ->> 'a')::int,
        streak = case when (r ->> 'won')::boolean then greatest(streak, 0) + 1 else least(streak, 0) - 1 end, played_at = now() where id = (r ->> 'id')::uuid;
      if found then insert into public.match_players values (p_id, (r ->> 'id')::uuid, r ->> 'hero', (r ->> 'team')::int, (r ->> 'won')::boolean, (r ->> 'gone')::boolean, (r ->> 'mvp')::boolean, (r ->> 'k')::int, (r ->> 'd')::int, (r ->> 'a')::int, (r ->> 'delta')::int); end if;
    end loop;
  end if;
  for r in select * from jsonb_array_elements(p_rows) loop select aura into v from public.players where id = (r ->> 'id')::uuid; if found then out := out || jsonb_build_object(r ->> 'id', v); end if; end loop;
  return out;
end $$;

revoke execute on all functions in schema private from public, anon, authenticated;
revoke execute on function public.name_problem(text), public.login_email(text, text), public.ranking(), public.me(), public.delete_me(), public.finish_match(text, uuid, int, int, jsonb) from public, anon, authenticated;
grant execute on function public.name_problem(text), public.login_email(text, text), public.ranking(), public.finish_match(text, uuid, int, int, jsonb) to anon, authenticated;
grant execute on function public.me(), public.delete_me() to authenticated;
