'use server'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'

export async function votarMVP(tournamentId: string, playerId: string) {
  const supabase    = await createClient()
  const headersList = await headers()
  const ip          = headersList.get('x-forwarded-for')?.split(',')[0]?.trim()
             ?? headersList.get('x-real-ip')
             ?? 'unknown'

  // Comprobar si ya votó
  const { data: existing } = await supabase
    .from('mvp_votes')
    .select('id')
    .eq('tournament_id', tournamentId)
    .eq('voter_ip', ip)
    .single()

  if (existing) return { error: 'Ya has votado en este torneo' }

  const { error } = await supabase.from('mvp_votes').insert({
    tournament_id: tournamentId,
    player_id:     playerId,
    voter_ip:      ip,
  })

  if (error) return { error: error.message }

  revalidatePath(`/torneos/${tournamentId}`)
  return { success: true }
}

export async function getMVPRanking(tournamentId: string) {
  const supabase = await createClient()

  const { data } = await supabase
    .from('mvp_votes')
    .select('player_id, players(id, full_name, number, team_id, teams(name))')
    .eq('tournament_id', tournamentId)

  if (!data) return []

  // Contar votos por jugador
  const counts: Record<string, { player: any; votes: number }> = {}
  for (const v of data) {
    const id = v.player_id
    if (!counts[id]) counts[id] = { player: v.players, votes: 0 }
    counts[id].votes++
  }

  return Object.values(counts)
    .sort((a, b) => b.votes - a.votes)
    .slice(0, 10)
}

export async function getMVPGlobal() {
  const supabase = await createClient()

  const { data } = await supabase
    .from('players')
    .select('*, teams(name, city)')
    .gt('total_mvps', 0)
    .order('total_mvps', { ascending: false })
    .limit(10)

  return data ?? []
}

export async function cerrarVotacionMVP(tournamentId: string) {
  const supabase = await createClient()

  // Obtener el jugador con más votos
  const ranking = await getMVPRanking(tournamentId)
  if (!ranking.length) return { error: 'No hay votos' }

  const winner = ranking[0]

  // Incrementar contador de MVPs del jugador
  await supabase
    .from('players')
    .update({ total_mvps: supabase.rpc('increment', { row_id: winner.player.id }) })
    .eq('id', winner.player.id)

  // Forma más directa
  const { data: player } = await supabase
    .from('players')
    .select('total_mvps')
    .eq('id', winner.player.id)
    .single()

  await supabase
    .from('players')
    .update({ total_mvps: (player?.total_mvps ?? 0) + 1 })
    .eq('id', winner.player.id)

  revalidatePath(`/torneos/${tournamentId}`)
  return { success: true, winner }
}
