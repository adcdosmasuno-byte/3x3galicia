import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { Navbar } from '@/components/shared/Navbar'
import { BracketViewer } from '@/components/bracket/BracketViewer'
import { GenerateBracketButton } from './GenerateBracketButton'
import { ChevronRight, Zap } from 'lucide-react'

export const revalidate = 0

export default async function AdminBracketsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: t } = await supabase
    .from('tournaments').select('*').eq('id', id).single()
  if (!t) notFound()

  const { data: registrations } = await supabase
    .from('registrations')
    .select('category, teams(id, name)')
    .eq('tournament_id', t.id)
    .eq('status', 'approved')

  const { data: matches } = await supabase
    .from('matches')
    .select('*, team_a:teams!matches_team_a_id_fkey(id,name), team_b:teams!matches_team_b_id_fkey(id,name)')
    .eq('tournament_id', t.id)
    .order('scheduled_at')

  // Count approved teams by category
  const catCounts: Record<string, number> = {}
  registrations?.forEach(r => {
    const cat = r.category ?? 'Sin categoría'
    catCounts[cat] = (catCounts[cat] ?? 0) + 1
  })

  // Build rounds for viewer
  const rounds = buildRounds(matches ?? [])

  return (
    <div className="min-h-screen bg-brand-black">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        <div className="flex items-center gap-2 text-xs text-zinc-600 mb-8">
          <Link href="/admin/torneos" className="hover:text-zinc-400 transition-colors">Torneos</Link>
          <ChevronRight size={12} />
          <Link href={`/admin/torneos/${t.id}`} className="hover:text-zinc-400 transition-colors">{t.name}</Link>
          <ChevronRight size={12} />
          <span className="text-zinc-400">Brackets</span>
        </div>

        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display font-800 text-3xl text-white uppercase">Brackets</h1>
        </div>

        {/* Generate per category */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
          {t.categories?.map((cat: string) => {
            const count    = catCounts[cat] ?? 0
            const hasEnough = count >= 2
            return (
              <div key={cat} className="card p-5 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-display font-700 text-white uppercase">{cat}</h3>
                    <p className="text-sm text-zinc-500 mt-0.5">
                      {count} equipo{count !== 1 ? 's' : ''} aprobado{count !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <div className={`w-2.5 h-2.5 rounded-full mt-1 ${hasEnough ? 'bg-emerald-400' : 'bg-red-500'}`} />
                </div>

                {hasEnough ? (
                  <GenerateBracketButton tournamentId={t.id} category={cat} teamCount={count} />
                ) : (
                  <div className="text-xs text-zinc-600 italic py-2">
                    Necesitas al menos 2 equipos aprobados para generar el bracket.
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Bracket viewer */}
        {rounds.length > 0 ? (
          <div>
            <h2 className="heading-section text-2xl text-white mb-6">Bracket actual</h2>
            <div className="card p-6 overflow-x-auto">
              {t.categories?.map((cat: string) => {
                const catRounds = rounds.filter(r => r.category === cat)
                if (!catRounds.length) return null
                return <BracketViewer key={cat} rounds={catRounds} category={cat} />
              })}
            </div>
          </div>
        ) : (
          <div className="card p-12 text-center">
            <Zap size={36} className="text-zinc-700 mx-auto mb-4" />
            <p className="text-zinc-500 text-sm">
              Genera el bracket cuando hayas aprobado todos los equipos.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

function buildRounds(matches: any[]) {
  const order   = ['Grupo A', 'Grupo B', 'Grupo C', 'Grupo D', 'Ronda 1', 'Cuartos', 'Semis', '3º Puesto', 'Final']
  const byRound: Record<string, any[]> = {}
  for (const m of matches) {
    const r = m.round ?? 'Partido'
    if (!byRound[r]) byRound[r] = []
    byRound[r].push({
      id: m.id, teamA: m.team_a?.name ?? null, teamB: m.team_b?.name ?? null,
      scoreA: m.score_a, scoreB: m.score_b, status: m.status, round: m.round,
      category: (m as any).category ?? '',
    })
  }
  return Object.entries(byRound)
    .sort(([a], [b]) => { const ai = order.indexOf(a); const bi = order.indexOf(b); return ai - bi })
    .map(([label, ms]) => ({ label, matches: ms, category: ms[0]?.category ?? '' }))
}
