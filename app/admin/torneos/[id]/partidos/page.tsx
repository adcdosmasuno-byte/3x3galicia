import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { Navbar } from '@/components/shared/Navbar'
import { LiveScoreBoard } from '@/components/live-score/LiveScoreBoard'
import { STATUS_LABELS, cn } from '@/lib/utils'
import { ChevronRight, Plus, Clock } from 'lucide-react'

export const revalidate = 0

export default async function AdminPartidosPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: t } = await supabase
    .from('tournaments').select('*').eq('id', id).single()
  if (!t) notFound()

  const { data: matches } = await supabase
    .from('matches')
    .select(`
      *,
      team_a:teams!matches_team_a_id_fkey(id, name, logo_url),
      team_b:teams!matches_team_b_id_fkey(id, name, logo_url),
      tournaments(name, city)
    `)
    .eq('tournament_id', id)
    .order('scheduled_at', { ascending: true })

  const live      = matches?.filter(m => m.status === 'live')      ?? []
  const scheduled = matches?.filter(m => m.status === 'scheduled') ?? []
  const finished  = matches?.filter(m => m.status === 'finished')  ?? []

  return (
    <div className="min-h-screen bg-brand-black">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-zinc-600 mb-8">
          <Link href="/admin/torneos" className="hover:text-zinc-400 transition-colors">Torneos</Link>
          <ChevronRight size={12} />
          <Link href={`/admin/torneos/${t.id}`} className="hover:text-zinc-400 transition-colors">{t.name}</Link>
          <ChevronRight size={12} />
          <span className="text-zinc-400">Partidos</span>
        </div>

        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display font-800 text-3xl text-white uppercase">Partidos</h1>
          <Link href={`/admin/torneos/${t.id}/partidos/nuevo`}
                className="btn-primary text-sm py-2.5 px-5 flex items-center gap-2">
            <Plus size={15} /> Nuevo partido
          </Link>
        </div>

        {/* Live matches - full scoreboard with controls */}
        {live.length > 0 && (
          <section className="mb-10">
            <div className="flex items-center gap-2 mb-5">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <h2 className="heading-section text-xl text-white">En vivo</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-5">
              {live.map(m => (
                <LiveScoreBoard key={m.id} match={m} isAdmin={true} />
              ))}
            </div>
          </section>
        )}

        {/* Scheduled */}
        {scheduled.length > 0 && (
          <section className="mb-10">
            <h2 className="heading-section text-xl text-white mb-5 flex items-center gap-2">
              <Clock size={18} className="text-brand-orange" /> Programados
            </h2>
            <div className="space-y-3">
              {scheduled.map(m => (
                <MatchRow key={m.id} match={m} tournamentId={t.id} />
              ))}
            </div>
          </section>
        )}

        {/* Finished */}
        {finished.length > 0 && (
          <section>
            <h2 className="heading-section text-xl text-zinc-500 mb-5">Finalizados</h2>
            <div className="space-y-2">
              {finished.map(m => (
                <MatchRow key={m.id} match={m} tournamentId={t.id} finished />
              ))}
            </div>
          </section>
        )}

        {(!matches || matches.length === 0) && (
          <div className="card p-12 text-center">
            <p className="text-zinc-500 text-sm mb-4">No hay partidos. Genera el bracket primero.</p>
            <Link href={`/admin/torneos/${t.id}/brackets`}
                  className="btn-primary inline-flex items-center gap-2 text-sm py-2.5 px-5">
              Ir a brackets
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

function MatchRow({ match: m, tournamentId, finished }: {
  match: any; tournamentId: string; finished?: boolean
}) {
  const winA = finished && m.score_a > m.score_b
  const winB = finished && m.score_b > m.score_a

  return (
    <Link href={`/admin/torneos/${tournamentId}/partidos/${m.id}`}
          className={cn('card-hover flex items-center gap-4 px-5 py-4', finished && 'opacity-60 hover:opacity-100')}>
      {m.round && (
        <span className="text-xs text-zinc-600 font-display font-700 uppercase w-20 shrink-0 hidden sm:block truncate">
          {m.round}
        </span>
      )}

      <div className="flex-1 grid grid-cols-3 items-center gap-3">
        <span className={cn('text-right font-display font-700 truncate text-sm',
          winA ? 'text-brand-orange' : 'text-white')}>
          {m.team_a?.name ?? '?'}
        </span>

        <div className="text-center">
          {finished ? (
            <span className="font-display font-800 text-lg text-white">
              {m.score_a} – {m.score_b}
            </span>
          ) : m.status === 'live' ? (
            <div className="flex items-center justify-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              <span className="text-red-400 text-xs font-display font-700">LIVE</span>
            </div>
          ) : (
            <span className="text-zinc-600 text-sm font-display font-700">VS</span>
          )}
        </div>

        <span className={cn('font-display font-700 truncate text-sm',
          winB ? 'text-brand-orange' : 'text-white')}>
          {m.team_b?.name ?? '?'}
        </span>
      </div>

      {m.scheduled_at && !finished && (
        <span className="text-xs text-zinc-600 shrink-0 hidden sm:block">
          {new Date(m.scheduled_at).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}
        </span>
      )}

      <ChevronRight size={14} className="text-zinc-700 shrink-0" />
    </Link>
  )
}
