import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { formatDate, STATUS_LABELS } from '@/lib/utils'
import {
  Trophy, Users, Calendar, Zap, Settings,
  ClipboardList, BarChart2, ArrowRight, Plus,
} from 'lucide-react'
import { Navbar } from '@/components/shared/Navbar'
import { ApproveRegistrationButton } from './ApproveRegistrationButton'

export default async function AdminTournamentPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: tournament } = await supabase
    .from('tournaments')
    .select('*')
    .eq('id', params.id)
    .single()

  if (!tournament) redirect('/admin/torneos')

  const { data: registrations } = await supabase
    .from('registrations')
    .select('*, teams(id, name, logo_url, city), players(id, full_name, number)')
    .eq('tournament_id', params.id)
    .order('created_at', { ascending: false })

  const { data: matches } = await supabase
    .from('matches')
    .select('*, team_a:teams!matches_team_a_id_fkey(name), team_b:teams!matches_team_b_id_fkey(name)')
    .eq('tournament_id', params.id)
    .order('scheduled_at', { ascending: true })

  const pending  = registrations?.filter(r => r.status === 'pending')  ?? []
  const approved = registrations?.filter(r => r.status === 'approved') ?? []
  const live     = matches?.filter(m => m.status === 'live')            ?? []
  const status   = STATUS_LABELS[tournament.status]

  return (
    <div className="min-h-screen bg-brand-black">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className={`badge text-xs ${status.color}`}>{status.label}</span>
              <span className="text-xs text-zinc-600">Admin panel</span>
            </div>
            <h1 className="font-display font-800 text-3xl text-white uppercase">{tournament.name}</h1>
            <p className="text-zinc-500 mt-1">{tournament.city} · {formatDate(tournament.date_start)}</p>
          </div>
          <div className="flex gap-2">
            <Link href={`/admin/torneos/${params.id}/editar`}
                  className="btn-secondary text-sm py-2.5 px-5 flex items-center gap-2">
              <Settings size={15} /> Editar
            </Link>
            <Link href={`/admin/torneos/${params.id}/partidos/nuevo`}
                  className="btn-primary text-sm py-2.5 px-5 flex items-center gap-2">
              <Plus size={15} /> Partido
            </Link>
          </div>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
          {[
            { icon: ClipboardList, label: 'Pendientes', value: pending.length,  color: 'text-amber-400',   bg: 'bg-amber-900/20' },
            { icon: Users,         label: 'Aprobados',  value: approved.length, color: 'text-emerald-400', bg: 'bg-emerald-900/20' },
            { icon: Trophy,        label: 'Partidos',   value: matches?.length ?? 0, color: 'text-brand-orange', bg: 'bg-brand-orange/10' },
            { icon: Zap,           label: 'En vivo',    value: live.length,     color: 'text-red-400',     bg: 'bg-red-900/20' },
          ].map(({ icon: Icon, label, value, color, bg }) => (
            <div key={label} className="card p-5 flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center`}>
                <Icon size={20} className={color} />
              </div>
              <div>
                <div className={`font-display font-800 text-2xl ${color}`}>{value}</div>
                <div className="text-xs text-zinc-500 uppercase tracking-wider">{label}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Pending registrations */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="heading-section text-xl text-white flex items-center gap-2">
                <ClipboardList size={18} className="text-brand-orange" />
                Inscripciones pendientes
                {pending.length > 0 && (
                  <span className="w-5 h-5 rounded-full bg-amber-500 text-black text-xs font-800 flex items-center justify-center">
                    {pending.length}
                  </span>
                )}
              </h2>
            </div>

            {pending.length === 0 ? (
              <div className="card p-8 text-center text-zinc-500 text-sm">
                No hay inscripciones pendientes
              </div>
            ) : (
              <div className="space-y-3">
                {pending.map(reg => (
                  <div key={reg.id} className="card p-4">
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div>
                        <div className="font-display font-700 text-white">{reg.teams?.name}</div>
                        <div className="text-xs text-zinc-500 mt-0.5">
                          {reg.teams?.city} · {reg.category} · {reg.players?.length ?? 0} jugadores
                        </div>
                      </div>
                      <div className="text-xs text-zinc-600">
                        {new Date(reg.created_at).toLocaleDateString('es')}
                      </div>
                    </div>

                    {/* Players */}
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {reg.players?.map((p: { id: string; full_name: string; number: number }) => (
                        <span key={p.id} className="text-xs px-2 py-0.5 rounded bg-brand-darker border border-brand-border text-zinc-400">
                          #{p.number} {p.full_name}
                        </span>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <ApproveRegistrationButton registrationId={reg.id} action="approve" />
                      <ApproveRegistrationButton registrationId={reg.id} action="reject" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Matches */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="heading-section text-xl text-white flex items-center gap-2">
                <Trophy size={18} className="text-brand-orange" /> Partidos
              </h2>
              <Link href={`/admin/torneos/${params.id}/partidos`}
                    className="text-sm text-zinc-500 hover:text-white flex items-center gap-1 transition-colors">
                Ver todos <ArrowRight size={14} />
              </Link>
            </div>

            {(!matches || matches.length === 0) ? (
              <div className="card p-8 text-center">
                <p className="text-zinc-500 text-sm mb-4">No hay partidos creados</p>
                <Link href={`/admin/torneos/${params.id}/brackets`}
                      className="btn-primary text-sm py-2.5 px-5 inline-flex items-center gap-2">
                  <Zap size={15} /> Generar bracket
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {matches.slice(0, 6).map(match => {
                  const s = STATUS_LABELS[match.status]
                  return (
                    <Link key={match.id} href={`/admin/torneos/${params.id}/partidos/${match.id}`}
                          className="card-hover flex items-center gap-4 p-4">
                      <div className="flex-1 grid grid-cols-3 items-center gap-2 text-sm">
                        <span className="text-right font-display font-700 text-white truncate">
                          {match.team_a?.name ?? '?'}
                        </span>
                        <div className="text-center">
                          {match.status !== 'scheduled' ? (
                            <span className="font-display font-800 text-base text-white">
                              {match.score_a} – {match.score_b}
                            </span>
                          ) : (
                            <span className="text-zinc-600 text-xs">VS</span>
                          )}
                        </div>
                        <span className="font-display font-700 text-white truncate">
                          {match.team_b?.name ?? '?'}
                        </span>
                      </div>
                      <span className={`badge text-xs ${s.color} shrink-0`}>{s.label}</span>
                    </Link>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
