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
