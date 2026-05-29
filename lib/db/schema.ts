import {
  pgTable, uuid, text, integer, boolean, timestamp,
  date, numeric, jsonb, uniqueIndex, index,
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// ─── PROFILES ────────────────────────────────────────────────────────────────
export const profiles = pgTable('profiles', {
  id:        uuid('id').primaryKey(),
  username:  text('username').unique(),
  fullName:  text('full_name'),
  avatarUrl: text('avatar_url'),
  role:      text('role').notNull().default('public'),
  locale:    text('locale').default('es'),
  createdAt: timestamp('created_at').defaultNow(),
})

// ─── TOURNAMENTS ─────────────────────────────────────────────────────────────
export const tournaments = pgTable('tournaments', {
  id:          uuid('id').primaryKey().defaultRandom(),
  slug:        text('slug').unique().notNull(),
  name:        text('name').notNull(),
  description: text('description'),
  location:    text('location'),
  city:        text('city'),
  lat:         numeric('lat'),
  lng:         numeric('lng'),
  dateStart:   date('date_start').notNull(),
  dateEnd:     date('date_end'),
  categories:  text('categories').array().default([]),
  maxTeams:    integer('max_teams').default(16),
  status:      text('status').default('draft'),
  qrCodeUrl:   text('qr_code_url'),
  bannerUrl:   text('banner_url'),
  adminId:     uuid('admin_id').references(() => profiles.id),
  createdAt:   timestamp('created_at').defaultNow(),
}, t => ({
  slugIdx: uniqueIndex('tournaments_slug_idx').on(t.slug),
  statusIdx: index('tournaments_status_idx').on(t.status),
}))

// ─── TEAMS ───────────────────────────────────────────────────────────────────
export const teams = pgTable('teams', {
  id:         uuid('id').primaryKey().defaultRandom(),
  slug:       text('slug').unique().notNull(),
  name:       text('name').notNull(),
  logoUrl:    text('logo_url'),
  category:   text('category'),
  captainId:  uuid('captain_id').references(() => profiles.id),
  city:       text('city'),
  rankingPts: integer('ranking_pts').default(0),
  createdAt:  timestamp('created_at').defaultNow(),
})

// ─── PLAYERS ─────────────────────────────────────────────────────────────────
export const players = pgTable('players', {
  id:        uuid('id').primaryKey().defaultRandom(),
  profileId: uuid('profile_id').references(() => profiles.id),
  teamId:    uuid('team_id').references(() => teams.id),
  fullName:  text('full_name').notNull(),
  number:    integer('number'),
  photoUrl:  text('photo_url'),
  totalPts:  integer('total_pts').default(0),
  totalMvps: integer('total_mvps').default(0),
  createdAt: timestamp('created_at').defaultNow(),
})

// ─── REGISTRATIONS ───────────────────────────────────────────────────────────
export const registrations = pgTable('registrations', {
  id:           uuid('id').primaryKey().defaultRandom(),
  tournamentId: uuid('tournament_id').references(() => tournaments.id, { onDelete: 'cascade' }),
  teamId:       uuid('team_id').references(() => teams.id),
  category:     text('category'),
  status:       text('status').default('pending'),
  notes:        text('notes'),
  createdAt:    timestamp('created_at').defaultNow(),
}, t => ({
  uniq: uniqueIndex('reg_tournament_team_idx').on(t.tournamentId, t.teamId),
}))

// ─── BRACKETS ────────────────────────────────────────────────────────────────
export const brackets = pgTable('brackets', {
  id:           uuid('id').primaryKey().defaultRandom(),
  tournamentId: uuid('tournament_id').references(() => tournaments.id, { onDelete: 'cascade' }),
  category:     text('category'),
  type:         text('type').default('single_elim'),
  structure:    jsonb('structure'),
  createdAt:    timestamp('created_at').defaultNow(),
})

// ─── MATCHES ─────────────────────────────────────────────────────────────────
export const matches = pgTable('matches', {
  id:           uuid('id').primaryKey().defaultRandom(),
  tournamentId: uuid('tournament_id').references(() => tournaments.id, { onDelete: 'cascade' }),
  bracketId:    uuid('bracket_id').references(() => brackets.id),
  teamAId:      uuid('team_a_id').references(() => teams.id),
  teamBId:      uuid('team_b_id').references(() => teams.id),
  scoreA:       integer('score_a').default(0),
  scoreB:       integer('score_b').default(0),
  status:       text('status').default('scheduled'),
  round:        text('round'),
  court:        text('court'),
  scheduledAt:  timestamp('scheduled_at'),
  finishedAt:   timestamp('finished_at'),
  createdAt:    timestamp('created_at').defaultNow(),
}, t => ({
  statusIdx: index('matches_status_idx').on(t.status),
  tournIdx:  index('matches_tournament_idx').on(t.tournamentId),
}))

// ─── STATS ───────────────────────────────────────────────────────────────────
export const stats = pgTable('stats', {
  id:       uuid('id').primaryKey().defaultRandom(),
  matchId:  uuid('match_id').references(() => matches.id, { onDelete: 'cascade' }),
  playerId: uuid('player_id').references(() => players.id),
  teamId:   uuid('team_id').references(() => teams.id),
  points:   integer('points').default(0),
  assists:  integer('assists').default(0),
  fouls:    integer('fouls').default(0),
})

// ─── RANKINGS ────────────────────────────────────────────────────────────────
export const rankings = pgTable('rankings', {
  id:          uuid('id').primaryKey().defaultRandom(),
  teamId:      uuid('team_id').references(() => teams.id).unique(),
  points:      integer('points').default(0),
  tournaments: integer('tournaments').default(0),
  wins:        integer('wins').default(0),
  losses:      integer('losses').default(0),
  updatedAt:   timestamp('updated_at').defaultNow(),
})

// ─── MVP VOTES ────────────────────────────────────────────────────────────────
export const mvpVotes = pgTable('mvp_votes', {
  id:           uuid('id').primaryKey().defaultRandom(),
  tournamentId: uuid('tournament_id').references(() => tournaments.id, { onDelete: 'cascade' }),
  playerId:     uuid('player_id').references(() => players.id),
  voterIp:      text('voter_ip'),
  createdAt:    timestamp('created_at').defaultNow(),
}, t => ({
  uniq: uniqueIndex('mvp_tournament_voter_idx').on(t.tournamentId, t.voterIp),
}))

// ─── MEDIA ───────────────────────────────────────────────────────────────────
export const media = pgTable('media', {
  id:           uuid('id').primaryKey().defaultRandom(),
  tournamentId: uuid('tournament_id').references(() => tournaments.id),
  url:          text('url').notNull(),
  type:         text('type').default('photo'),
  approved:     boolean('approved').default(false),
  uploadedBy:   uuid('uploaded_by').references(() => profiles.id),
  createdAt:    timestamp('created_at').defaultNow(),
})

// ─── NOTIFICATIONS ────────────────────────────────────────────────────────────
export const notifications = pgTable('notifications', {
  id:        uuid('id').primaryKey().defaultRandom(),
  userId:    uuid('user_id').references(() => profiles.id, { onDelete: 'cascade' }),
  type:      text('type'),
  title:     text('title'),
  body:      text('body'),
  read:      boolean('read').default(false),
  createdAt: timestamp('created_at').defaultNow(),
})

// ─── RELATIONS ────────────────────────────────────────────────────────────────
export const tournamentsRelations = relations(tournaments, ({ many, one }) => ({
  registrations: many(registrations),
  matches:       many(matches),
  brackets:      many(brackets),
  media:         many(media),
  admin:         one(profiles, { fields: [tournaments.adminId], references: [profiles.id] }),
}))

export const teamsRelations = relations(teams, ({ many, one }) => ({
  players:       many(players),
  registrations: many(registrations),
  ranking:       one(rankings, { fields: [teams.id], references: [rankings.teamId] }),
}))

export const matchesRelations = relations(matches, ({ one, many }) => ({
  tournament: one(tournaments, { fields: [matches.tournamentId], references: [tournaments.id] }),
  teamA:      one(teams, { fields: [matches.teamAId], references: [teams.id] }),
  teamB:      one(teams, { fields: [matches.teamBId], references: [teams.id] }),
  stats:      many(stats),
}))
