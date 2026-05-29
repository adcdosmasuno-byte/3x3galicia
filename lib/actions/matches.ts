'use server'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getMatches(tournamentId: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from('matches')
    .select(`
      *,
      team_a:teams!matches_team_a_id_fkey(id, name, logo_url),
      team_b:teams!matches_team_b_id_fkey(id, name, logo_url)
    `)
    .eq('tournament_id', tournamentId)
    .order('scheduled_at', { ascending: true })
  return data ?? []
}

export async function getLiveMatches() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('matches')
    .select(`
      *,
      team_a:teams!matches_team_a_id_fkey(id, name, logo_url),
      team_b:teams!matches_team_b_id_fkey(id, name, logo_url),
      tournaments(name, city)
    `)
    .eq('status', 'live')
    .order('created_at', { ascending: false })
  return data ?? []
}

export async function startMatch(matchId: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('matches')
    .update({ status: 'live' })
    .eq('id', matchId)
  if (error) return { error: error.message }
  revalidatePath('/live')
  return { success: true }
}

export async function updateScore(matchId: string, team: 'a' | 'b', points: 1 | 2) {
  const supabase = await createClient()

  // Get current score
  const { data: match } = await supabase
    .from('matches')
    .select('score_a, score_b')
    .eq('id', matchId)
    .single()

  if (!match) return { error: 'Partido no encontrado' }

  const field   = team === 'a' ? 'score_a' : 'score_b'
  const current = team === 'a' ? match.score_a : match.score_b

  const { error } = await supabase
    .from('matches')
    .update({ [field]: current + points })
    .eq('id', matchId)

  if (error) return { error: error.message }
  // Realtime broadcast happens automatically via Supabase
  return { success: true }
}

export async function finishMatch(matchId: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('matches')
    .update({ status: 'finished', finished_at: new Date().toISOString() })
    .eq('id', matchId)
  if (error) return { error: error.message }
  revalidatePath('/live')
  revalidatePath('/torneos')
  return { success: true }
}

export async function createMatch(data: {
  tournamentId: string
  teamAId:      string
  teamBId:      string
  round:        string
  court?:       string
  scheduledAt?: string
}) {
  const supabase = await createClient()
  const { data: match, error } = await supabase.from('matches').insert({
    tournament_id: data.tournamentId,
    team_a_id:     data.teamAId,
    team_b_id:     data.teamBId,
    round:         data.round,
    court:         data.court,
    scheduled_at:  data.scheduledAt,
    status:        'scheduled',
  }).select().single()

  if (error) return { error: error.message }
  revalidatePath(`/admin/torneos/${data.tournamentId}`)
  return { success: true, match }
}

export async function updateMatchStats(matchId: string, stats: {
  playerId: string
  teamId:   string
  points:   number
  assists:  number
  fouls:    number
}[]) {
  const supabase = await createClient()
  // Delete existing stats first
  await supabase.from('stats').delete().eq('match_id', matchId)
  // Insert new
  const rows = stats.map(s => ({
    match_id:  matchId,
    player_id: s.playerId,
    team_id:   s.teamId,
    points:    s.points,
    assists:   s.assists,
    fouls:     s.fouls,
  }))
  const { error } = await supabase.from('stats').insert(rows)
  if (error) return { error: error.message }

  // Update player totals
  for (const s of stats) {
    await supabase.rpc('increment_player_stats', {
      p_player_id: s.playerId,
      p_points:    s.points,
    })
  }

  return { success: true }
}
