import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Navbar } from '@/components/shared/Navbar'
import { formatDate, STATUS_LABELS, cn } from '@/lib/utils'
import { Plus, Trophy, MapPin, Calendar, Users, ChevronRight } from 'lucide-react'

export const revalidate = 0

export default async function AdminTorneosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()

  if (!profile || !['admin', 'superadmin'].includes(profile.role)) redirect('/')

  const query = profile.role === 'superadmin'
    ? supabase.from('tournaments').select('*, registrations(count)').order('created_at', { ascending: false })
    : supabase.from('tournaments').select('*, registrations(count)').eq('admin_id', user.id).order('created_at', { ascending: false })

  const { data: tournaments } = await query

  const counts = {
    total:    tournaments?.length ?? 0,
    open:     tournaments?.filter(t => t.status === 'open').length ?? 0,
    ongoing:  tournaments?.filter(t => t.status === 'ongoing').length ?? 0,
    finished: tournaments?.filter(t => t.status === 'finished').length ?? 0,
  }

  return (
    <div className="min-h-screen bg-brand-black">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <p className="text-brand-orange text-sm uppercase tracking-widest font-500 mb-1">Panel admin</p>
            <h1 className="font-display font-800 text-3xl text-white uppercase">Torneos</h1>
          </div>
          <Link href="/admin/torneos/nuevo" className="btn-primary flex items-center gap-2 py-3 px-5">
            <Plus size={16} /> Nuevo torneo
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
          {[
            { label: 'Total',      value: counts.total,    color: 'text-white' },
            { label: 'Abiertos',   value: counts.open,     color: 'text-emerald-400' },
            { label: 'En curso',   value: counts.ongoing,  color: 'text-brand-orange' },
            { label: 'Finalizados',value: counts.finished, color: 'text-zinc-400' },
          ].map(s => (
            <div key={s.label} className="card p-5 text-center">
              <div className={`font-display font-800 text-3xl ${s.color}`}>{s.value}</div>
              <div className="text-xs text-zinc-600 uppercase tracking-wider mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tournament list */}
        {(!tournaments || tournaments.length === 0) ? (
          <div className="card p-16 text-center">
            <Trophy size={40} className="text-zinc-700 mx-auto mb-4" />
            <h2 className="font-display font-700 text-xl text-white uppercase mb-2">Sin torneos</h2>
            <p className="text-zinc-500 text-sm mb-6">Crea el primer torneo del circuito.</p>
            <Link href="/admin/torneos/nuevo" className="btn-primary inline-flex items-center gap-2 py-3 px-6">
              <Plus size={16} /> Crear torneo
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {tournaments.map(t => {
              const status   = STATUS_LABELS[t.status]
              const regCount = t.registrations?.[0]?.count ?? 0
              const pct      = Math.min((regCount / t.max_teams) * 100, 100)
              return (
                <Link
                  key={t.id}
                  href={`/admin/torneos/${t.id}`}
                  className="card-hover flex flex-col sm:flex-row sm:items-center gap-4 p-5 group"
                >
                  {/* Status dot */}
                  <div className={cn(
                    'w-2 h-2 rounded-full shrink-0',
                    t.status === 'ongoing'  ? 'bg-red-500 animate-pulse' :
                    t.status === 'open'     ? 'bg-emerald-400' :
                    t.status === 'finished' ? 'bg-zinc-500' :
                    t.status === 'draft'    ? 'bg-zinc-700' : 'bg-amber-400',
                  )} />

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-display font-700 text-white text-lg group-hover:text-brand-orange transition-colors truncate">
                        {t.name}
                      </span>
                      <span className={cn('badge text-xs shrink-0', status.color)}>{status.label}</span>
                    </div>
                    <div className="flex flex-wrap gap-4 text-xs text-zinc-500">
                      <span className="flex items-center gap-1"><MapPin size={10} />{t.city}</span>
                      <span className="flex items-center gap-1"><Calendar size={10} />{formatDate(t.date_start)}</span>
                      <span className="flex items-center gap-1"><Users size={10} />{regCount}/{t.max_teams} equipos</span>
                    </div>
                  </div>

                  {/* Progress */}
                  <div className="sm:w-32 space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-600">Capacidad</span>
                      <span className={pct >= 100 ? 'text-red-400' : pct >= 75 ? 'text-amber-400' : 'text-zinc-400'}>
                        {Math.round(pct)}%
                      </span>
                    </div>
                    <div className="h-1.5 bg-brand-muted rounded-full overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full',
                          pct >= 100 ? 'bg-red-500' : pct >= 75 ? 'bg-amber-400' : 'bg-brand-orange',
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <ChevronRight size={16} className="text-zinc-600 shrink-0 hidden sm:block" />
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
