import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Navbar } from '@/components/shared/Navbar'
import { Footer } from '@/components/shared/Footer'
import { BracketViewer } from '@/components/bracket/BracketViewer'
import { LiveScoreBoard } from '@/components/live-score/LiveScoreBoard'
import { formatDate, STATUS_LABELS, cn } from '@/lib/utils'
import {
  MapPin, Calendar, Users, Trophy, ArrowRight,
  Share2, QrCode, Clock, ChevronRight,
} from 'lucide-react'

export const revalidate = 30

export default async function TorneoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: t } = await supabase
    .from('tournaments')
    .select('*')
    .eq('id', id)
    .neq('status', 'draft')
    .single()

  if (!t) notFound()

  const [{ data: registrations }, { data: matches }, { data: liveMatches }] = await Promise.all([
    supabase
      .from('registrations')
      .select('*, teams(id, name, logo_url, city)')
      .eq('tournament_id', t.id)
      .eq('status', 'approved')
      .order('created_at'),
    supabase
      .from('matches')
      .select('*, team_a:teams!matches_team_a_id_fkey(id,name,logo_url), team_b:teams!matches_team_b_id_fkey(id,name,logo_url)')
      .eq('tournament_id', t.id)
      .order('scheduled_at'),
    supabase
      .from('matches')
      .select('*, team_a:teams!matches_team_a_id_fkey(id,name,logo_url), team_b:teams!matches_team_b_id_fkey(id,name,logo_url), tournaments(name,city)')
      .eq('tournament_id', t.id)
      .eq('status', 'live'),
  ])

  const status   = STATUS_LABELS[t.status]
  const regCount = registrations?.length ?? 0
  const pct      = Math.min((regCount / t.max_teams) * 100, 100)
  const isOpen   = t.status === 'open'
  const isLive   = t.status === 'ongoing'

  // Build bracket rounds from matches
  const rounds = buildRounds(matches ?? [])

  return (
    <div className="min-h-screen bg-brand-black">
      <Navbar />

      {/* Hero */}
      <div className="relative pt-16 overflow-hidden">
        <div className="absolute inset-0 court-texture opacity-20 pointer-events-none" />
        <div className="absolute top-0 left-1/4 w-96 h-96
                        bg-gradient-radial from-brand-orange/10 via-transparent to-transparent
                        rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-zinc-600 mb-6">
            <Link href="/torneos" className="hover:text-zinc-400 transition-colors">Torneos</Link>
            <ChevronRight size={12} />
            <span className="text-zinc-400">{t.name}</span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-start gap-8">
            {/* Info */}
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <span className={cn('badge', status.color)}>{status.label}</span>
                {isLive && (
                  <span className="flex items-center gap-1.5 text-xs text-red-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                    En vivo ahora
                  </span>
                )}
              </div>

              <h1 className="font-display font-800 text-4xl sm:text-5xl text-white uppercase leading-none mb-4">
                {t.name}
              </h1>

              <div className="flex flex-wrap gap-5 text-sm text-zinc-400 mb-5">
                <div className="flex items-center gap-2">
                  <MapPin size={15} className="text-brand-orange" />
                  {t.location ?? t.city}
                </div>
                <div className="flex items-center gap-2">
                  <Calendar size={15} className="text-brand-orange" />
                  {formatDate(t.date_start)}
                  {t.date_end && t.date_end !== t.date_start && <> — {formatDate(t.date_end)}</>}
                </div>
                <div className="flex items-center gap-2">
                  <Users size={15} className="text-brand-orange" />
                  {regCount}/{t.max_teams} equipos
                </div>
              </div>

              {t.description && (
                <p className="text-zinc-400 leading-relaxed max-w-xl">{t.description}</p>
              )}

              <div className="flex flex-wrap gap-1.5 mt-4">
                {t.categories?.map((c: string) => (
                  <span key={c}
                        className="text-xs px-3 py-1 rounded-full bg-brand-blue/10 text-brand-blue border border-brand-blue/20">
                    {c}
                  </span>
                ))}
              </div>
            </div>

            {/* CTA card */}
            <div className="lg:w-72 shrink-0">
              <div className="card p-6 space-y-5">
                {/* Capacity */}
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-zinc-500">Equipos inscritos</span>
                    <span className={cn(
                      'font-display font-700',
                      pct >= 100 ? 'text-red-400' : pct >= 75 ? 'text-amber-400' : 'text-white',
                    )}>
                      {regCount}/{t.max_teams}
                    </span>
                  </div>
                  <div className="h-2 bg-brand-muted rounded-full overflow-hidden">
                    <div
                      className={cn(
                        'h-full rounded-full transition-all',
                        pct >= 100 ? 'bg-red-500' : pct >= 75 ? 'bg-amber-400' : 'bg-gradient-to-r from-brand-orange to-brand-orangeL',
                      )}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {isOpen && pct < 100 ? (
                  <Link
                    href={`/inscripcion?torneo=${t.id}`}
                    className="btn-primary w-full py-3.5 text-center block"
                  >
                    Inscribir equipo
                  </Link>
                ) : isOpen && pct >= 100 ? (
                  <div className="py-3.5 text-center text-sm text-red-400 border border-red-500/20 rounded-xl bg-red-950/20">
                    Torneo completo
                  </div>
                ) : isLive ? (
                  <Link href="/live" className="btn-primary w-full py-3.5 text-center block flex items-center justify-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                    Ver en vivo
                  </Link>
                ) : null}

                {t.qr_code_url && (
                  <div className="flex items-center justify-center gap-2 text-xs text-zinc-500">
                    <QrCode size={14} className="text-brand-orange" />
                    <span>Escanea el QR para inscribirte</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 space-y-12">
        {/* Live matches */}
        {liveMatches && liveMatches.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-6">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <h2 className="heading-section text-2xl text-white">Partidos en vivo</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-5">
              {liveMatches.map((m: any) => (
                <LiveScoreBoard key={m.id} match={m} isAdmin={false} />
              ))}
            </div>
          </section>
        )}

        {/* Bracket */}
        {rounds.length > 0 && (
          <section>
            <h2 className="heading-section text-2xl text-white mb-6">Bracket</h2>
            <div className="card p-6 overflow-x-auto">
              {t.categories?.map((cat: string) => {
                const catRounds = rounds.filter(r => r.category === cat)
                if (!catRounds.length) return null
                return (
                  <BracketViewer
                    key={cat}
                    rounds={catRounds}
                    category={cat}
                  />
                )
              })}
            </div>
          </section>
        )}

        {/* Recent matches (non-live) */}
        {matches && matches.length > 0 && (
          <section>
            <h2 className="heading-section text-2xl text-white mb-6">Resultados</h2>
            <div className="space-y-2">
              {matches
                .filter((m: any) => m.status !== 'live')
                .map((m: any) => {
                  const ms     = STATUS_LABELS[m.status]
                  const winA   = m.status === 'finished' && m.score_a > m.score_b
                  const winB   = m.status === 'finished' && m.score_b > m.score_a
                  return (
                    <div key={m.id} className="card flex items-center gap-4 px-5 py-4">
                      {m.round && (
                        <span className="text-xs text-zinc-600 font-display font-700 uppercase w-20 shrink-0 hidden sm:block">
                          {m.round}
                        </span>
                      )}
                      <div className="flex-1 grid grid-cols-3 items-center gap-3 text-sm">
                        <span className={cn(
                          'text-right font-display font-700 truncate',
                          winA ? 'text-brand-orange' : 'text-white',
                        )}>
                          {m.team_a?.name ?? '?'}
                        </span>
                        <div className="text-center">
                          {m.status !== 'scheduled' ? (
                            <span className="font-display font-800 text-lg text-white">
                              {m.score_a} – {m.score_b}
                            </span>
                          ) : (
                            <div className="flex flex-col items-center">
                              <span className="text-zinc-600 font-display font-700">VS</span>
                              {m.scheduled_at && (
                                <span className="text-xs text-zinc-600 flex items-center gap-1">
                                  <Clock size={10} />
                                  {new Date(m.scheduled_at).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                        <span className={cn(
                          'font-display font-700 truncate',
                          winB ? 'text-brand-orange' : 'text-white',
                        )}>
                          {m.team_b?.name ?? '?'}
                        </span>
                      </div>
                      <span className={cn('badge text-xs shrink-0 hidden sm:inline-flex', ms?.color)}>
                        {ms?.label}
                      </span>
                    </div>
                  )
                })}
            </div>
          </section>
        )}

        {/* Teams */}
        {registrations && registrations.length > 0 && (
          <section>
            <h2 className="heading-section text-2xl text-white mb-6">
              Equipos participantes
              <span className="text-zinc-600 font-body font-400 text-base ml-2 normal-case">
                ({regCount})
              </span>
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {registrations.map((reg: any) => (
                <Link
                  key={reg.id}
                  href={`/equipos/${reg.teams?.id}`}
                  className="card-hover p-4 text-center group"
                >
                  <div className="w-12 h-12 rounded-xl bg-brand-orange/10 border border-brand-orange/20
                                  flex items-center justify-center mx-auto mb-3
                                  font-display font-800 text-brand-orange text-sm
                                  group-hover:border-brand-orange/50 transition-colors">
                    {reg.teams?.name?.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="font-display font-700 text-white text-sm truncate">
                    {reg.teams?.name}
                  </div>
                  {reg.teams?.city && (
                    <div className="text-xs text-zinc-600 mt-0.5 flex items-center justify-center gap-1">
                      <MapPin size={9} /> {reg.teams.city}
                    </div>
                  )}
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      <Footer />
    </div>
  )
}

// ── Helpers ────────────────────────────────────────────────────────────────
function buildRounds(matches: any[]) {
  const roundOrder = ['Grupos', 'Cuartos', 'Semis', 'Final', '3º Puesto']
  const byRound: Record<string, any[]> = {}

  for (const m of matches) {
    const r = m.round ?? 'Partido'
    if (!byRound[r]) byRound[r] = []
    byRound[r].push({
      id:     m.id,
      teamA:  m.team_a?.name ?? null,
      teamB:  m.team_b?.name ?? null,
      scoreA: m.score_a,
      scoreB: m.score_b,
      status: m.status,
      round:  m.round,
      category: m.category ?? '',
    })
  }

  return Object.entries(byRound)
    .sort(([a], [b]) => {
      const ai = roundOrder.indexOf(a)
      const bi = roundOrder.indexOf(b)
      if (ai === -1 && bi === -1) return a.localeCompare(b)
      if (ai === -1) return 1
      if (bi === -1) return -1
      return ai - bi
    })
    .map(([label, matches]) => ({ label, matches, category: matches[0]?.category ?? '' }))
}
