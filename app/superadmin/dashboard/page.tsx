import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Navbar } from '@/components/shared/Navbar'
import { formatDate } from '@/lib/utils'
import {
  Trophy, Users, Zap, BarChart2,
  TrendingUp, Shield, Settings, ChevronRight, Plus,
} from 'lucide-react'

export const revalidate = 0

export default async function SuperadminDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('role, full_name').eq('id', user.id).single()
  if (profile?.role !== 'superadmin') redirect('/')

  // Fetch metrics in parallel
  const [
    { count: totalTournaments },
    { count: totalTeams },
    { count: totalPlayers },
    { count: totalMatches },
    { count: pendingRegs },
    { data: recentTournaments },
    { data: topTeams },
  ] = await Promise.all([
    supabase.from('tournaments').select('*', { count: 'exact', head: true }),
    supabase.from('teams').select('*', { count: 'exact', head: true }),
    supabase.from('players').select('*', { count: 'exact', head: true }),
    supabase.from('matches').select('*', { count: 'exact', head: true }),
    supabase.from('registrations').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('tournaments').select('*').order('created_at', { ascending: false }).limit(5),
    supabase.from('rankings').select('*, teams(name, city)').order('points', { ascending: false }).limit(5),
  ])

  const metrics = [
    { icon: Trophy,    label: 'Torneos',    value: totalTournaments ?? 0, color: 'text-brand-orange', bg: 'bg-brand-orange/10' },
    { icon: Users,     label: 'Equipos',    value: totalTeams       ?? 0, color: 'text-brand-blue',   bg: 'bg-brand-blue/10' },
    { icon: Users,     label: 'Jugadores',  value: totalPlayers     ?? 0, color: 'text-emerald-400',  bg: 'bg-emerald-900/20' },
    { icon: Zap,       label: 'Partidos',   value: totalMatches     ?? 0, color: 'text-amber-400',    bg: 'bg-amber-900/20' },
    { icon: BarChart2, label: 'Pend. inscr.',value: pendingRegs    ?? 0, color: 'text-red-400',       bg: 'bg-red-900/20' },
  ]

  return (
    <div className="min-h-screen bg-brand-black">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Shield size={16} className="text-brand-blue" />
              <span className="text-brand-blue text-sm uppercase tracking-widest font-500">Superadmin</span>
            </div>
            <h1 className="font-display font-800 text-3xl text-white uppercase">
              Bienvenido, {profile?.full_name?.split(' ')[0] ?? 'Admin'}
            </h1>
          </div>
          <Link href="/admin/torneos/nuevo" className="btn-primary flex items-center gap-2 py-3 px-5">
            <Plus size={16} /> Nuevo torneo
          </Link>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-10">
          {metrics.map(m => (
            <div key={m.label} className="card p-5">
              <div className={`w-10 h-10 rounded-xl ${m.bg} flex items-center justify-center mb-3`}>
                <m.icon size={20} className={m.color} />
              </div>
              <div className={`font-display font-800 text-3xl ${m.color}`}>{m.value}</div>
              <div className="text-xs text-zinc-600 uppercase tracking-wider mt-1">{m.label}</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Recent tournaments */}
          <div>
            <div className="flex items-center justify-between mb-5">
              <h2 className="heading-section text-xl text-white">Torneos recientes</h2>
              <Link href="/admin/torneos" className="text-xs text-zinc-500 hover:text-white flex items-center gap-1 transition-colors">
                Ver todos <ChevronRight size={12} />
              </Link>
            </div>
            <div className="space-y-2">
              {recentTournaments?.map(t => {
                const STATUS_COLOR: Record<string, string> = {
                  draft: 'bg-zinc-700', open: 'bg-emerald-400', ongoing: 'bg-red-500 animate-pulse',
                  finished: 'bg-zinc-500', cancelled: 'bg-zinc-800', full: 'bg-amber-400',
                }
                return (
                  <Link key={t.id} href={`/admin/torneos/${t.id}`}
                        className="card-hover flex items-center gap-4 px-5 py-4 group">
                    <div className={`w-2 h-2 rounded-full shrink-0 ${STATUS_COLOR[t.status] ?? 'bg-zinc-700'}`} />
                    <div className="flex-1 min-w-0">
                      <div className="font-display font-700 text-white group-hover:text-brand-orange transition-colors truncate">
                        {t.name}
                      </div>
                      <div className="text-xs text-zinc-600">{t.city} · {formatDate(t.date_start)}</div>
                    </div>
                    <ChevronRight size={14} className="text-zinc-700 shrink-0" />
                  </Link>
                )
              })}
            </div>
          </div>

          {/* Top teams */}
          <div>
            <div className="flex items-center justify-between mb-5">
              <h2 className="heading-section text-xl text-white flex items-center gap-2">
                <TrendingUp size={18} className="text-brand-orange" /> Top equipos
              </h2>
              <Link href="/ranking" className="text-xs text-zinc-500 hover:text-white flex items-center gap-1 transition-colors">
                Ranking <ChevronRight size={12} />
              </Link>
            </div>
            <div className="space-y-2">
              {topTeams?.map((r, i) => (
                <div key={r.id} className="card flex items-center gap-4 px-5 py-3">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center font-display font-800 text-xs shrink-0
                    ${i === 0 ? 'bg-amber-400/20 text-amber-400' :
                      i === 1 ? 'bg-zinc-400/20 text-zinc-300' :
                      i === 2 ? 'bg-orange-700/20 text-orange-600' :
                      'text-zinc-600'}`}>
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-display font-700 text-white truncate">{(r as any).teams?.name}</div>
                    <div className="text-xs text-zinc-600">{(r as any).teams?.city}</div>
                  </div>
                  <div className="font-display font-800 text-brand-orange">{r.points}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick actions */}
        <div className="mt-10 card p-6">
          <h2 className="heading-section text-lg text-white mb-5 flex items-center gap-2">
            <Settings size={16} className="text-brand-orange" /> Acciones rápidas
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { href: '/admin/torneos/nuevo',  label: 'Crear torneo',    icon: Plus },
              { href: '/admin/torneos',        label: 'Ver torneos',     icon: Trophy },
              { href: '/ranking',              label: 'Ver ranking',     icon: BarChart2 },
              { href: '/live',                 label: 'Live score',      icon: Zap },
            ].map(a => (
              <Link key={a.href} href={a.href}
                    className="card p-4 flex flex-col items-center gap-2 text-center hover:border-brand-orange/30 transition-colors group">
                <a.icon size={22} className="text-zinc-500 group-hover:text-brand-orange transition-colors" />
                <span className="text-sm text-zinc-400 group-hover:text-white transition-colors">{a.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
