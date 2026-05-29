-- ══════════════════════════════════════════════════════════════════
-- Sprint 3 — MVP + Notificaciones + Políticas adicionales
-- Ejecutar en Supabase SQL Editor
-- ══════════════════════════════════════════════════════════════════

-- ── Políticas MVP votes ──────────────────────────────────────────
create policy "mvp_votes_insert" on public.mvp_votes
for insert with check (true);

create policy "mvp_votes_select" on public.mvp_votes
for select using (true);

-- ── Políticas Notificaciones ─────────────────────────────────────
create policy "notifications_insert_service" on public.notifications
for insert with check (true);

-- ── Habilitar Realtime ───────────────────────────────────────────
-- Ejecutar estos dos comandos por separado si dan error juntos:
alter publication supabase_realtime add table public.matches;
alter publication supabase_realtime add table public.notifications;

-- ── Función para incrementar MVPs ───────────────────────────────
create or replace function public.increment_player_mvps(p_player_id uuid)
returns void language plpgsql as $$
begin
  update public.players
  set total_mvps = total_mvps + 1
  where id = p_player_id;
end;
$$;

-- ── Vista pública de estadísticas globales ───────────────────────
create or replace view public.global_stats as
select
  (select count(*) from public.tournaments where status != 'draft')::int  as total_tournaments,
  (select count(*) from public.teams)::int                                 as total_teams,
  (select count(*) from public.players)::int                               as total_players,
  (select count(*) from public.matches where status = 'finished')::int     as total_matches,
  (select count(*) from public.matches where status = 'live')::int         as live_matches;
