-- ══════════════════════════════════════════════════════════════════
-- 3x3 Galicia — Schema completo v1
-- Ejecutar en Supabase SQL editor
-- ══════════════════════════════════════════════════════════════════

-- Extensiones
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm";

-- ── PROFILES ─────────────────────────────────────────────────────
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  username    text unique,
  full_name   text,
  avatar_url  text,
  role        text not null default 'public'
              check (role in ('superadmin','admin','captain','public')),
  locale      text default 'es',
  created_at  timestamptz default now()
);

-- Auto-crear profile al registrarse
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── TOURNAMENTS ──────────────────────────────────────────────────
create table if not exists public.tournaments (
  id            uuid primary key default uuid_generate_v4(),
  slug          text unique not null,
  name          text not null,
  description   text,
  location      text,
  city          text,
  lat           numeric,
  lng           numeric,
  date_start    date not null,
  date_end      date,
  categories    text[] default '{}',
  max_teams     int default 16,
  status        text default 'draft'
                check (status in ('draft','open','full','ongoing','finished','cancelled')),
  qr_code_url   text,
  banner_url    text,
  admin_id      uuid references public.profiles(id),
  created_at    timestamptz default now()
);
create index if not exists tournaments_status_idx on tournaments(status);
create index if not exists tournaments_date_idx   on tournaments(date_start);

-- ── TEAMS ────────────────────────────────────────────────────────
create table if not exists public.teams (
  id          uuid primary key default uuid_generate_v4(),
  slug        text unique not null,
  name        text not null,
  logo_url    text,
  category    text,
  captain_id  uuid references public.profiles(id),
  city        text,
  ranking_pts int default 0,
  created_at  timestamptz default now()
);

-- ── PLAYERS ──────────────────────────────────────────────────────
create table if not exists public.players (
  id          uuid primary key default uuid_generate_v4(),
  profile_id  uuid references public.profiles(id),
  team_id     uuid references public.teams(id) on delete set null,
  full_name   text not null,
  number      int,
  photo_url   text,
  total_pts   int default 0,
  total_mvps  int default 0,
  created_at  timestamptz default now()
);

-- ── REGISTRATIONS ────────────────────────────────────────────────
create table if not exists public.registrations (
  id              uuid primary key default uuid_generate_v4(),
  tournament_id   uuid not null references public.tournaments(id) on delete cascade,
  team_id         uuid references public.teams(id),
  category        text,
  status          text default 'pending'
                  check (status in ('pending','approved','rejected','waitlist')),
  notes           text,
  created_at      timestamptz default now(),
  unique(tournament_id, team_id)
);
create index if not exists reg_tournament_idx on registrations(tournament_id);
create index if not exists reg_status_idx     on registrations(status);

-- ── BRACKETS ─────────────────────────────────────────────────────
create table if not exists public.brackets (
  id              uuid primary key default uuid_generate_v4(),
  tournament_id   uuid references public.tournaments(id) on delete cascade,
  category        text,
  type            text default 'single_elim'
                  check (type in ('groups','single_elim','double_elim')),
  structure       jsonb,
  created_at      timestamptz default now()
);

-- ── MATCHES ──────────────────────────────────────────────────────
create table if not exists public.matches (
  id              uuid primary key default uuid_generate_v4(),
  tournament_id   uuid references public.tournaments(id) on delete cascade,
  bracket_id      uuid references public.brackets(id),
  team_a_id       uuid references public.teams(id),
  team_b_id       uuid references public.teams(id),
  score_a         int default 0,
  score_b         int default 0,
  status          text default 'scheduled'
                  check (status in ('scheduled','live','finished')),
  round           text,
  court           text,
  scheduled_at    timestamptz,
  finished_at     timestamptz,
  created_at      timestamptz default now()
);
create index if not exists matches_status_idx     on matches(status);
create index if not exists matches_tournament_idx on matches(tournament_id);

-- ── STATS ────────────────────────────────────────────────────────
create table if not exists public.stats (
  id          uuid primary key default uuid_generate_v4(),
  match_id    uuid references public.matches(id) on delete cascade,
  player_id   uuid references public.players(id),
  team_id     uuid references public.teams(id),
  points      int default 0,
  assists     int default 0,
  fouls       int default 0
);

-- ── RANKINGS ─────────────────────────────────────────────────────
create table if not exists public.rankings (
  id          uuid primary key default uuid_generate_v4(),
  team_id     uuid unique references public.teams(id),
  points      int default 0,
  tournaments int default 0,
  wins        int default 0,
  losses      int default 0,
  updated_at  timestamptz default now()
);

-- ── MVP VOTES ────────────────────────────────────────────────────
create table if not exists public.mvp_votes (
  id              uuid primary key default uuid_generate_v4(),
  tournament_id   uuid references public.tournaments(id) on delete cascade,
  player_id       uuid references public.players(id),
  voter_ip        text,
  created_at      timestamptz default now(),
  unique(tournament_id, voter_ip)
);

-- ── MEDIA ────────────────────────────────────────────────────────
create table if not exists public.media (
  id              uuid primary key default uuid_generate_v4(),
  tournament_id   uuid references public.tournaments(id),
  url             text not null,
  type            text default 'photo' check (type in ('photo','video')),
  approved        bool default false,
  uploaded_by     uuid references public.profiles(id),
  created_at      timestamptz default now()
);

-- ── NOTIFICATIONS ────────────────────────────────────────────────
create table if not exists public.notifications (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid references public.profiles(id) on delete cascade,
  type        text,
  title       text,
  body        text,
  read        bool default false,
  created_at  timestamptz default now()
);
create index if not exists notif_user_idx on notifications(user_id, read);

-- ══════════════════════════════════════════════════════════════════
-- TRIGGERS
-- ══════════════════════════════════════════════════════════════════

-- Auto-crear ranking entry cuando se registra un equipo
create or replace function public.create_team_ranking()
returns trigger language plpgsql as $$
begin
  insert into public.rankings (team_id) values (new.id)
  on conflict (team_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_team_created on public.teams;
create trigger on_team_created
  after insert on public.teams
  for each row execute function public.create_team_ranking();

-- Actualizar ranking al finalizar partido
create or replace function public.update_ranking_on_match_finish()
returns trigger language plpgsql as $$
declare
  pts_winner int := 3;
  pts_loser  int := 1;
begin
  if new.status = 'finished' and old.status != 'finished' then
    -- Team A
    insert into public.rankings (team_id, points, tournaments, wins, losses)
    values (
      new.team_a_id,
      case when new.score_a > new.score_b then pts_winner else pts_loser end,
      1,
      case when new.score_a > new.score_b then 1 else 0 end,
      case when new.score_a < new.score_b then 1 else 0 end
    )
    on conflict (team_id) do update set
      points      = rankings.points      + excluded.points,
      tournaments = rankings.tournaments + 0,
      wins        = rankings.wins        + excluded.wins,
      losses      = rankings.losses      + excluded.losses,
      updated_at  = now();

    -- Team B
    insert into public.rankings (team_id, points, tournaments, wins, losses)
    values (
      new.team_b_id,
      case when new.score_b > new.score_a then pts_winner else pts_loser end,
      1,
      case when new.score_b > new.score_a then 1 else 0 end,
      case when new.score_b < new.score_a then 1 else 0 end
    )
    on conflict (team_id) do update set
      points      = rankings.points      + excluded.points,
      tournaments = rankings.tournaments + 0,
      wins        = rankings.wins        + excluded.wins,
      losses      = rankings.losses      + excluded.losses,
      updated_at  = now();
  end if;
  return new;
end;
$$;

drop trigger if exists match_finish_ranking on public.matches;
create trigger match_finish_ranking
  after update on public.matches
  for each row execute function public.update_ranking_on_match_finish();

-- Incrementar estadísticas de jugador
create or replace function public.increment_player_stats(p_player_id uuid, p_points int)
returns void language plpgsql as $$
begin
  update public.players
  set total_pts = total_pts + p_points
  where id = p_player_id;
end;
$$;

-- ══════════════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY
-- ══════════════════════════════════════════════════════════════════

alter table public.profiles       enable row level security;
alter table public.tournaments    enable row level security;
alter table public.teams          enable row level security;
alter table public.players        enable row level security;
alter table public.registrations  enable row level security;
alter table public.matches        enable row level security;
alter table public.stats          enable row level security;
alter table public.rankings       enable row level security;
alter table public.mvp_votes      enable row level security;
alter table public.media          enable row level security;
alter table public.notifications  enable row level security;

-- Profiles
create policy "profiles_public_read"   on public.profiles for select using (true);
create policy "profiles_own_write"     on public.profiles for update using (auth.uid() = id);

-- Tournaments: public read, admin write
create policy "tournaments_public_read"  on public.tournaments for select using (status != 'draft' or auth.uid() = admin_id);
create policy "tournaments_admin_write"  on public.tournaments for all using (
  auth.uid() = admin_id or
  exists(select 1 from public.profiles where id = auth.uid() and role = 'superadmin')
);

-- Teams & players: public read
create policy "teams_public_read"    on public.teams    for select using (true);
create policy "players_public_read"  on public.players  for select using (true);
create policy "rankings_public_read" on public.rankings for select using (true);
create policy "stats_public_read"    on public.stats    for select using (true);

-- Registrations: admins can read all; public can insert
create policy "reg_admin_read" on public.registrations for select using (
  exists(select 1 from public.tournaments t
    where t.id = tournament_id
    and (t.admin_id = auth.uid() or
         exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'superadmin')))
);
create policy "reg_public_insert" on public.registrations for insert with check (true);

-- Matches: public read non-draft
create policy "matches_public_read"  on public.matches for select using (true);
create policy "matches_admin_write"  on public.matches for all using (
  exists(select 1 from public.tournaments t
    join public.profiles p on p.id = auth.uid()
    where t.id = tournament_id
    and (t.admin_id = auth.uid() or p.role = 'superadmin'))
);

-- MVP votes: anyone can vote once
create policy "mvp_public_read"   on public.mvp_votes for select using (true);
create policy "mvp_public_insert" on public.mvp_votes for insert with check (true);

-- Media: public read approved
create policy "media_public_read"   on public.media for select using (approved = true);
create policy "media_user_insert"   on public.media for insert with check (auth.uid() is not null);

-- Notifications: own only
create policy "notif_own" on public.notifications for all using (user_id = auth.uid());

-- ══════════════════════════════════════════════════════════════════
-- REALTIME (habilitar para live score)
-- ══════════════════════════════════════════════════════════════════
-- Ejecutar en Supabase Dashboard → Database → Replication:
-- alter publication supabase_realtime add table public.matches;
-- alter publication supabase_realtime add table public.notifications;
