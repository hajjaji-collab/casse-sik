-- Neon Data API + Managed Better Auth. Run in the Neon SQL Editor after Auth and Data API are enabled.
create table if not exists public.leaderboard_scores (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid(),
  player_name text not null check (
    char_length(player_name) between 2 and 16
    and player_name ~ '^[[:alnum:] _-]+$'
  ),
  score integer not null check (score between 0 and 10000000),
  level_reached integer not null check (level_reached between 1 and 20),
  created_at timestamptz not null default now()
);

alter table public.leaderboard_scores
  drop constraint if exists leaderboard_scores_level_reached_check;

alter table public.leaderboard_scores
  add constraint leaderboard_scores_level_reached_check
  check (level_reached between 1 and 20);

alter table public.leaderboard_scores enable row level security;

drop policy if exists "Anyone can read leaderboard scores" on public.leaderboard_scores;
drop policy if exists "Anyone can submit a valid score" on public.leaderboard_scores;
drop policy if exists "Signed-in players can submit their own scores" on public.leaderboard_scores;
drop policy if exists "Players can read their own scores" on public.leaderboard_scores;

create policy "Players can read their own scores"
  on public.leaderboard_scores
  for select
  to authenticated
  using (user_id = auth.uid());

create policy "Signed-in players can submit their own scores"
  on public.leaderboard_scores
  for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and char_length(player_name) between 2 and 16
    and player_name ~ '^[[:alnum:] _-]+$'
    and score between 0 and 10000000
    and level_reached between 1 and 20
  );

revoke all on table public.leaderboard_scores from public, anonymous, authenticated;
grant select, insert on public.leaderboard_scores to authenticated;
grant usage on schema public to anonymous, authenticated;
grant usage, select on sequence public.leaderboard_scores_id_seq to authenticated;

create index if not exists leaderboard_scores_user_best_idx
  on public.leaderboard_scores (user_id, score desc, level_reached desc, created_at asc)
  where user_id is not null;

create or replace function public.get_global_leaderboard()
returns table (player_name text, score integer, level_reached integer)
language sql
stable
security definer
set search_path = ''
as $$
  select best_scores.player_name, best_scores.score, best_scores.level_reached
  from (
    select distinct on (scores.user_id)
      scores.user_id,
      scores.player_name,
      scores.score,
      scores.level_reached,
      scores.created_at
    from public.leaderboard_scores as scores
    where scores.user_id is not null
    order by scores.user_id, scores.score desc, scores.level_reached desc, scores.created_at asc
  ) as best_scores
  order by best_scores.score desc, best_scores.level_reached desc, best_scores.created_at asc
  limit 10;
$$;

revoke all on function public.get_global_leaderboard() from public, anonymous, authenticated;
grant execute on function public.get_global_leaderboard() to anonymous, authenticated;

create or replace function public.get_my_best_score()
returns table (score integer, level_reached integer)
language sql
stable
security invoker
set search_path = ''
as $$
  select scores.score, scores.level_reached
  from public.leaderboard_scores as scores
  where scores.user_id = auth.uid()
  order by scores.score desc, scores.level_reached desc, scores.created_at asc
  limit 1;
$$;

revoke all on function public.get_my_best_score() from public, anonymous, authenticated;
grant execute on function public.get_my_best_score() to authenticated;
