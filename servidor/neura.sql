-- Neura Idle: ranking semanal e save na nuvem.
-- Cole tudo no SQL Editor do Supabase e clique em Run. Pode rodar de novo sem perder dados.
-- As tabelas ficam fechadas; o jogo só fala com o banco pelas funções neura_*.

create table if not exists public.neura_players (
  id uuid primary key default gen_random_uuid(),
  secret_hash bytea not null,
  nick text not null,
  hidden boolean not null default false,          -- marque true para tirar alguém do ranking
  created timestamptz not null default now());
create unique index if not exists neura_players_nick on public.neura_players (lower(nick));
create index if not exists neura_players_created on public.neura_players (created);
create table if not exists public.neura_scores (
  week int not null, league int not null, player uuid not null references public.neura_players(id) on delete cascade,
  score bigint not null, updated timestamptz not null default now(), primary key (week, player));
create index if not exists neura_scores_top on public.neura_scores (week, league, score desc, updated);
create table if not exists public.neura_saves (
  player uuid primary key references public.neura_players(id) on delete cascade,
  data text not null, rev int not null default 1, dev text, updated timestamptz not null default now());

alter table public.neura_players enable row level security;
alter table public.neura_scores enable row level security;
alter table public.neura_saves enable row level security;
revoke all on public.neura_players, public.neura_scores, public.neura_saves from public;

create or replace function public.neura_auth(p_id uuid, p_secret text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.neura_players where id = p_id and secret_hash = sha256(convert_to(lower(coalesce(p_secret, '')), 'UTF8'))) then
    raise exception 'codigo_invalido'; end if;
end $$;

create or replace function public.neura_register(p_nick text) returns json
language plpgsql security definer set search_path = '' as $$
declare v_nick text := regexp_replace(btrim(coalesce(p_nick, '')), '\s+', ' ', 'g'); v_id uuid;
  v_secret text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
  if v_nick !~ '^[A-Za-zÀ-ÖØ-öø-ÿ0-9 _.-]{3,16}$' or v_nick !~ '[A-Za-zÀ-ÖØ-öø-ÿ0-9]' then raise exception 'nick_invalido'; end if;
  if (select count(*) from public.neura_players where created > now() - interval '1 hour') >= 500 then raise exception 'muitas_contas'; end if;
  begin
    insert into public.neura_players (nick, secret_hash) values (v_nick, sha256(convert_to(v_secret, 'UTF8'))) returning id into v_id;
  exception when unique_violation then raise exception 'nick_em_uso'; end;
  return json_build_object('id', v_id, 'secret', v_secret, 'nick', v_nick);
end $$;

-- semana: igual à do jogo (dias desde 1970 no fuso do jogador, +3, dividido por 7); aceita os fusos de -14h a +14h
-- e, por 2 dias depois do fim, a pontuação de quem terminou a semana sem internet
create or replace function public.neura_submit(p_id uuid, p_secret text, p_week int, p_league int, p_score bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare v_now numeric := extract(epoch from now()); v_hours numeric;
begin
  perform public.neura_auth(p_id, p_secret);
  if p_week is null or p_week < floor((floor((v_now - 50400 - 2 * 86400) / 86400) + 3) / 7) or p_week > floor((floor((v_now + 50400) / 86400) + 3) / 7) then return; end if;
  if p_league is null or p_league not between 0 and 6 or p_score is null or p_score < 0 then return; end if;
  -- teto do possível: uma simulação a cada 30 min desde o começo da semana, com até 100 pontos cada, e os dados
  v_hours := greatest(0, (v_now - (p_week * 7 - 3) * 86400) / 3600 + 14);
  if p_score > 35000 + 100 * 100 * 2 * (v_hours + 24) then return; end if;
  insert into public.neura_scores as s (week, league, player, score) values (p_week, p_league, p_id, p_score)
  on conflict (week, player) do update set score = excluded.score, updated = now() where excluded.score > s.score;   -- a liga da semana não muda
end $$;

create or replace function public.neura_top(p_id uuid, p_week int, p_league int) returns json
language sql stable security definer set search_path = '' as $$
  with r as (select s.player, p.nick, s.score, row_number() over (order by s.score desc, s.updated) as pos
             from public.neura_scores s join public.neura_players p on p.id = s.player
             where s.week = p_week and s.league = p_league and not p.hidden)
  select json_build_object(
    'top', coalesce((select json_agg(json_build_object('nick', nick, 'score', score, 'me', player is not distinct from p_id) order by pos) from r where pos <= 50), '[]'::json),
    'me', (select pos from r where player = p_id), 'total', (select count(*) from r));
$$;

create or replace function public.neura_save_put(p_id uuid, p_secret text, p_data text, p_rev int, p_dev text) returns json
language plpgsql security definer set search_path = '' as $$
declare v public.neura_saves;
begin
  perform public.neura_auth(p_id, p_secret);
  if p_data is null or length(p_data) > 60000 or left(p_data, 1) <> '{' then raise exception 'save_invalido'; end if;
  select * into v from public.neura_saves where player = p_id for update;
  if found and p_rev is not null and v.rev <> p_rev and v.dev is distinct from p_dev then return json_build_object('ok', false, 'rev', v.rev); end if;
  insert into public.neura_saves as s (player, data, dev) values (p_id, p_data, left(p_dev, 20))
  on conflict (player) do update set data = excluded.data, dev = excluded.dev, rev = s.rev + 1, updated = now() returning * into v;
  return json_build_object('ok', true, 'rev', v.rev);
end $$;

create or replace function public.neura_save_get(p_id uuid, p_secret text) returns json
language plpgsql security definer set search_path = '' as $$
begin
  perform public.neura_auth(p_id, p_secret);
  return (select json_build_object('nick', p.nick, 'data', s.data, 'rev', s.rev) from public.neura_players p left join public.neura_saves s on s.player = p.id where p.id = p_id);
end $$;

create or replace function public.neura_delete(p_id uuid, p_secret text) returns void
language plpgsql security definer set search_path = '' as $$
begin perform public.neura_auth(p_id, p_secret); delete from public.neura_players where id = p_id; end $$;

revoke execute on function public.neura_auth(uuid, text) from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on public.neura_players, public.neura_scores, public.neura_saves from anon, authenticated;
    revoke execute on function public.neura_auth(uuid, text) from anon, authenticated;
    grant execute on function public.neura_register(text), public.neura_submit(uuid, text, int, int, bigint), public.neura_top(uuid, int, int),
      public.neura_save_put(uuid, text, text, int, text), public.neura_save_get(uuid, text), public.neura_delete(uuid, text) to anon;
  end if; end $$;
