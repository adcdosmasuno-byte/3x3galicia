import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Navbar } from '@/components/shared/Navbar'
import { Footer } from '@/components/shared/Footer'
import { formatDate, pointsToRank, cn } from '@/lib/utils'
import { MapPin, Trophy, BarChart2, Users, Calendar, ChevronRight } from 'lucide-react'

export const revalidate = 120

export default async function EquipoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: team } = await supabase
    .from('teams')
    .select('*, rankings(*)')
    .eq('id', id)
    .single()

  if (!team) notFound()

  const [{ data: players }, { data: history }] = await Promise.all([
    supabase.from('players').select('*').eq('team_id', team.id).order('total_pts', { ascending: false }),
    supabase
      .from('registrations')
      .select('*, tournaments(id, name, date_start, city, status)')
      .eq('team_id', team.id)
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
      .limit(10),
  ])

  const ranking = team.rankings
  const tier    = pointsToRank(ranking?.points ?? 0)

  const TIER_STYLE: Record<string, string> = {
    Elite:   'text-amber-400 border-amber-400/30 bg-amber-400/10',
    Pro:     'text-brand-orange border-brand-orange/30 bg-brand-orange/10',
    Semi:    'text-zinc-300 border-zinc-500/30 bg-zinc-500/10',
    Amateur: 'text-zinc-500 border-zinc-700/30 bg-zinc-700/10',
  }

  return (
    <div className="min-h-screen bg-brand-black">
      <Navbar />

      {/* Hero */}
      <div className="relative pt-16 overflow-hidden border-b border-brand-border">
        <div className="absolute inset-0 court-texture opacity-20 pointer-events-none" />
        <div className="absolute top-0 right-1/4 w-80 h-80 bg-gradient-radial from-brand-orange/10 via-transparent to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            {/* Logo */}
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-brand-orange/10 border border-brand-orange/20
                            flex items-center justify-center font-display font-900 text-brand-orange text-2xl sm:text-3xl shrink-0">
              {team.name.slice(0, 2).toUpperCase()}
            </div>

            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <span className={cn('badge border text-sm px-3 py-1', TIER_STYLE[tier])}>
                  {tier}
                </span>
                {ranking?.points > 0 && (
                  <span className="text-xs text-zinc-500">
                    #{/* rank */} {ranking.points} pts
                  </span>
                )}
              </div>
              <h1 className="font-display font-800 text-4xl text-white uppercase leading-none mb-2">
                {team.name}
              </h1>
              {team.city && (
                <div className="flex items-center gap-1.5 text-zinc-500 text-sm">
                  <MapPin size={14} /> {team.city}
                </div>
              )}
            </div>

            {/* Stats summary */}
            <div className="grid grid-cols-3 gap-4 sm:gap-6">
              {[
                { label: 'Puntos',    value: ranking?.points ?? 0,      color: 'text-brand-orange' },
                { label: 'Victorias', value: ranking?.wins ?? 0,        color: 'text-emerald-400' },
                { label: 'Torneos',   value: ranking?.tournaments ?? 0, color: 'text-brand-blue' },
              ].map(s => (
                <div key={s.label} className="text-center">
                  <div className={`font-display font-800 text-2xl ${s.color}`}>{s.value}</div>
                  <div className="text-xs text-zinc-600 uppercase tracking-wider">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        {/* Players */}
        {players && players.length > 0 && (
          <section>
            <h2 className="heading-section text-2xl text-white mb-6 flex items-center gap-2">
              <Users size={20} className="text-brand-orange" /> Jugadores
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {players.map(p => (
                <div key={p.id} className="card p-5 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-brand-card border border-brand-border
                                  flex items-center justify-center font-display font-800 text-white text-sm shrink-0">
                    #{p.number ?? '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-display font-700 text-white truncate">{p.full_name}</div>
                    <div className="flex gap-3 mt-1 text-xs text-zinc-500">
                      <span className="flex items-center gap-1">
                        <BarChart2 size={10} className="text-brand-orange" /> {p.total_pts} pts
                      </span>
                      {p.total_mvps > 0 && (
                        <span className="flex items-center gap-1">
                          <Trophy size={10} className="text-amber-400" /> {p.total_mvps} MVP
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Tournament history */}
        {history && history.length > 0 && (
          <section>
            <h2 className="heading-section text-2xl text-white mb-6 flex items-center gap-2">
              <Calendar size={20} className="text-brand-orange" /> Historial
            </h2>
            <div className="space-y-2">
              {history.map((reg: any) => (
                <Link key={reg.id} href={`/torneos/${reg.tournaments?.id}`}
                      className="card-hover flex items-center gap-4 px-5 py-4 group">
                  <div className="flex-1">
                    <div className="font-display font-700 text-white group-hover:text-brand-orange transition-colors">
                      {reg.tournaments?.name}
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-zinc-500">
                      <span className="flex items-center gap-1"><MapPin size={10} />{reg.tournaments?.city}</span>
                      <span className="flex items-center gap-1"><Calendar size={10} />{formatDate(reg.tournaments?.date_start)}</span>
                    </div>
                  </div>
                  <ChevronRight size={14} className="text-zinc-600" />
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
