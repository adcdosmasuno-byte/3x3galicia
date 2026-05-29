'use server'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export type BracketType = 'single_elim' | 'groups' | 'groups_then_elim'

interface Team { id: string; name: string }

export async function generateBracket(tournamentId: string, category: string, type: BracketType) {
  const supabase = await createClient()

  const { data: regs } = await supabase
    .from('registrations')
    .select('team_id, teams(id, name)')
    .eq('tournament_id', tournamentId)
    .eq('status', 'approved')
    .eq('category', category)

  if (!regs || regs.length < 2) return { error: 'Se necesitan al menos 2 equipos aprobados' }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const teams: Team[] = (regs as any[])
    .map((r: any) => r.teams)
    .filter((t: any) => t !== null && typeof t === 'object' && 'id' in t) as Team[]

  const { data: existingBracket } = await supabase
    .from('brackets')
    .select('id')
    .eq('tournament_id', tournamentId)
    .eq('category', category)
    .single()

  if (existingBracket) {
    await supabase.from('matches').delete()
      .eq('tournament_id', tournamentId)
      .eq('bracket_id', existingBracket.id)
    await supabase.from('brackets').delete().eq('id', existingBracket.id)
  }

  if (type === 'single_elim' || type === 'groups_then_elim') {
    return await generateSingleElim(supabase, tournamentId, category, teams, type)
  } else {
    return await generateGroups(supabase, tournamentId, category, teams)
  }
}

async function generateSingleElim(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  tournamentId: string,
  category: string,
  teams: Team[],
  type: BracketType,
) {
  const shuffled  = [...teams].sort(() => Math.random() - 0.5)
  const size      = nextPowerOf2(shuffled.length)
  const byes      = size - shuffled.length
  const padded    = [...shuffled, ...Array(byes).fill(null)] as (Team | null)[]
  const structure = buildElimStructure(padded)

  const { data: bracket, error: bErr } = await supabase
    .from('brackets')
    .insert({ tournament_id: tournamentId, category, type, structure })
    .select()
    .single()

  if (bErr) return { error: bErr.message }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const matchRows: any[] = []
  for (let i = 0; i < padded.length; i += 2) {
    const teamA = padded[i]
    const teamB = padded[i + 1]
    if (!teamA) continue
    matchRows.push({
      tournament_id: tournamentId,
      bracket_id:    bracket.id,
      team_a_id:     teamA.id,
      team_b_id:     teamB?.id ?? null,
      round:         'Ronda 1',
      status:        teamB ? 'scheduled' : 'finished',
      score_a:       teamB ? 0 : 1,
      score_b:       0,
      category,
    })
  }

  const totalRounds = Math.log2(size)
  for (let round = 2; round <= totalRounds; round++) {
    const matchesInRound = size / Math.pow(2, round)
    const label = getRoundLabel(round, totalRounds)
    for (let i = 0; i < matchesInRound; i++) {
      matchRows.push({
        tournament_id: tournamentId,
        bracket_id:    bracket.id,
        team_a_id:     null,
        team_b_id:     null,
        round:         label,
        status:        'scheduled',
        score_a:       0,
        score_b:       0,
        category,
      })
    }
  }

  const { error: mErr } = await supabase.from('matches').insert(matchRows)
  if (mErr) return { error: mErr.message }

  revalidatePath(`/admin/torneos/${tournamentId}`)
  revalidatePath(`/torneos/${tournamentId}`)
  return { success: true, bracketId: bracket.id }
}

async function generateGroups(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  tournamentId: string,
  category: string,
  teams: Team[],
) {
  const shuffled   = [...teams].sort(() => Math.random() - 0.5)
  const groupSize  = shuffled.length <= 8 ? 4 : 3
  const groupCount = Math.ceil(shuffled.length / groupSize)
  const groups: Team[][] = Array.from({ length: groupCount }, () => [])
  shuffled.forEach((t, i) => groups[i % groupCount].push(t))

  const structure = { groups: groups.map((g, i) => ({ name: `Grupo ${String.fromCharCode(65 + i)}`, teams: g })) }

  const { data: bracket, error: bErr } = await supabase
    .from('brackets')
    .insert({ tournament_id: tournamentId, category, type: 'groups', structure })
    .select().single()

  if (bErr) return { error: bErr.message }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const matchRows: any[] = []
  for (let g = 0; g < groups.length; g++) {
    const grp   = groups[g]
    const label = `Grupo ${String.fromCharCode(65 + g)}`
    for (let i = 0; i < grp.length; i++) {
      for (let j = i + 1; j < grp.length; j++) {
        matchRows.push({
          tournament_id: tournamentId,
          bracket_id:    bracket.id,
          team_a_id:     grp[i].id,
          team_b_id:     grp[j].id,
          round:         label,
          status:        'scheduled',
          score_a:       0,
          score_b:       0,
          category,
        })
      }
    }
  }

  const { error: mErr } = await supabase.from('matches').insert(matchRows)
  if (mErr) return { error: mErr.message }

  revalidatePath(`/admin/torneos/${tournamentId}`)
  return { success: true, bracketId: bracket.id }
}

function nextPowerOf2(n: number) {
  let p = 1
  while (p < n) p *= 2
  return p
}

function getRoundLabel(round: number, totalRounds: number): string {
  const remaining = totalRounds - round + 1
  if (remaining === 1) return 'Final'
  if (remaining === 2) return 'Semis'
  if (remaining === 3) return 'Cuartos'
  return `Ronda ${round}`
}

function buildElimStructure(teams: (Team | null)[]) {
  const rounds = []
  let current  = teams
  let roundNum = 1
  while (current.length > 1) {
    const pairs = []
    for (let i = 0; i < current.length; i += 2) {
      pairs.push({ teamA: current[i], teamB: current[i + 1] ?? null })
    }
    rounds.push({ round: roundNum++, pairs })
    current = new Array(Math.ceil(current.length / 2)).fill(null)
  }
  return { rounds }
}
