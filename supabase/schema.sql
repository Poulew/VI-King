-- Bannières de Givre : table des sauvegardes en ligne (une ligne par compte).
-- À exécuter une fois dans Supabase : SQL Editor > New query > coller > Run.

create table if not exists public.saves (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

-- Droits de base pour les joueurs connectés (les nouveaux projets Supabase ne les donnent plus d'office) ;
-- les règles ci-dessous limitent ensuite chacun à sa propre ligne.
grant select, insert, update on public.saves to authenticated;

-- Chaque joueur ne peut lire et écrire que sa propre sauvegarde.
alter table public.saves enable row level security;

drop policy if exists "lire sa sauvegarde" on public.saves;
create policy "lire sa sauvegarde" on public.saves
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "créer sa sauvegarde" on public.saves;
create policy "créer sa sauvegarde" on public.saves
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "modifier sa sauvegarde" on public.saves;
create policy "modifier sa sauvegarde" on public.saves
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Garde-fou : une sauvegarde ne dépasse pas 512 Ko.
alter table public.saves drop constraint if exists saves_taille;
alter table public.saves add constraint saves_taille check (pg_column_size(data) < 524288);

-- ---------------------------------------------------------------------------
-- Classements en ligne (défi de la semaine, saga du jour, Valhalla).
-- Une ligne par joueur, mode et période ; seul le meilleur score est gardé.
create table if not exists public.scores (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  mode       text not null check (mode in ('week', 'day', 'valh')),
  period     text not null check (char_length(period) between 1 and 12),
  pseudo     text not null check (char_length(pseudo) between 1 and 18),
  score      integer not null check (score between 0 and 1000000),
  detail     jsonb not null default '{}'::jsonb check (pg_column_size(detail) < 2048),
  updated_at timestamptz not null default now(),
  primary key (user_id, mode, period)
);
create index if not exists scores_top on public.scores (mode, period, score desc);

-- Tout le monde peut lire le classement ; chacun n'écrit que sa propre ligne.
grant select on public.scores to anon, authenticated;
grant insert, update on public.scores to authenticated;
alter table public.scores enable row level security;

drop policy if exists "lire les classements" on public.scores;
create policy "lire les classements" on public.scores for select to anon, authenticated using (true);

drop policy if exists "inscrire son score" on public.scores;
create policy "inscrire son score" on public.scores
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "améliorer son score" on public.scores;
create policy "améliorer son score" on public.scores
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Envoi d'un score : garde le meilleur des deux (appelé par le jeu en fin de partie).
create or replace function public.submit_score(p_mode text, p_period text, p_pseudo text, p_score integer, p_detail jsonb default '{}'::jsonb)
returns void language sql security invoker set search_path = public as $$
  insert into public.scores (user_id, mode, period, pseudo, score, detail)
  values (auth.uid(), p_mode, p_period, p_pseudo, p_score, coalesce(p_detail, '{}'::jsonb))
  on conflict (user_id, mode, period) do update
    set score = greatest(public.scores.score, excluded.score),
        pseudo = excluded.pseudo,
        detail = case when excluded.score > public.scores.score then excluded.detail else public.scores.detail end,
        updated_at = now();
$$;
revoke all on function public.submit_score(text, text, text, integer, jsonb) from public, anon;
grant execute on function public.submit_score(text, text, text, integer, jsonb) to authenticated;
