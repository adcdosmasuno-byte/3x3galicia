import { createClient } from '@/lib/supabase/server'
import { Navbar } from '@/components/shared/Navbar'
import { Footer } from '@/components/shared/Footer'
import Link from 'next/link'
import { pointsToRank, cn } from '@/lib/utils'
import { MapPin, Trophy, Users, Search } from 'lucide-react'

export const revalidate = 120

export default async function EquiposPage({
  searchParams,
}: { searchParams: { q?: string; city?: string } }) {
  const supabase = await createClient()

  let query = supabase
    .from('teams')
    .select('*, rankings(points, wins, tournaments)')
    .order('ranking_pts', { ascending: false })

  if (searchParams.q)    query = query.ilike('name', `%${searchParams.q}%`)
  if (searchParams.city) query = query.ilike('city', `%${searchParams.city}%`)

  const { data: teams } = await query.limit(60)

  const { data: cities } = await supabase
    .from('teams').select('city').not('city', 'is', null).order('city')
  const uniqueCities = [...new Set(cities?.map(c => c.city).filter(Boolean))]

  return (
    <div className="min-h-screen bg-brand-black">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        {/* Header */}
        <div className="mb-8">
          <p className="text-brand-orange font-500 text-sm uppercase tracking-widest mb-2">Circuito 2026</p>
          <h1 className="font-display font-800 text-4xl text-white uppercase mb-2">Equipos</h1>
          <p className="text-zinc-500">{teams?.length ?? 0} equipos en el circuito</p>
        </div>

        {/* Search + filters */}
        <div className="flex flex-wrap gap-3 mb-8">
          <form className="flex-1 min-w-48 max-w-xs relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" />
            <input
              name="q"
              defaultValue={searchParams.q}
              placeholder="Buscar equipo..."
              className="w-full bg-brand-card border border-brand-border rounded-xl pl-9 pr-4 py-2.5
                         text-sm text-white placeholder-zinc-600 outline-none focus:border-brand-orange/50 transition-colors"
            />
          </form>

          {uniqueCities.length > 0 && (
            <form>
              <select
                name="city"
                defaultValue={searchParams.city}
                onChange={e => {
                  const url = new URL(window.location.href)
                  e.target.value ? url.searchParams.set('city', e.target.value) : url.searchParams.delete('city')
                  window.location.href = url.toString()
                }}
                className="bg-brand-card border border-brand-border rounded-xl px-4 py-2.5
                           text-sm text-zinc-400 outline-none focus:border-brand-orange/50 transition-colors cursor-pointer"
              >
                <option value="">Todas las ciudades</option>
                {uniqueCities.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </form>
          )}
        </div>

        {/* Grid */}
        {teams && teams.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {teams.map((team, i) => {
              const pts  = team.rankings?.points ?? 0
              const tier = pointsToRank(pts)
              const TIER_COLOR: Record<string, string> = {
                Elite:   'text-amber-400',
                Pro:     'text-brand-orange',
                Semi:    'text-zinc-300',
                Amateur: 'text-zinc-500',
              }

              return (
                <Link
                  key={team.id}
                  href={`/equipos/${team.id}`}
                  className="card-hover group p-4 flex flex-col items-center text-center gap-3"
                >
                  {/* Rank badge */}
                  {i < 3 && (
                    <div className={cn(
                      'absolute top-2 left-2 w-5 h-5 rounded-full flex items-center justify-center font-display font-800 text-[10px]',
                      i === 0 ? 'bg-amber-400/20 text-amber-400' :
                      i === 1 ? 'bg-zinc-400/20 text-zinc-300' :
                      'bg-orange-700/20 text-orange-600',
                    )}>
                      {i + 1}
                    </div>
                  )}

                  {/* Logo */}
                  <div className="w-14 h-14 rounded-2xl bg-brand-orange/10 border border-brand-orange/20
                                  flex items-center justify-center font-display font-800 text-brand-orange text-lg
                                  group-hover:border-brand-orange/50 group-hover:shadow-glow-orange transition-all">
                    {team.name.slice(0, 2).toUpperCase()}
                  </div>

                  {/* Name */}
                  <div>
                    <div className="font-display font-700 text-white text-sm leading-tight group-hover:text-brand-orange transition-colors line-clamp-2">
                      {team.name}
                    </div>
                    {team.city && (
                      <div className="flex items-center justify-center gap-1 mt-1 text-xs text-zinc-600">
                        <MapPin size={9} /> {team.city}
                      </div>
                    )}
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-2 text-xs">
                    <span className={cn('font-display font-700', TIER_COLOR[tier])}>
                      {pts} pts
                    </span>
                    {team.rankings?.wins > 0 && (
                      <span className="text-zinc-600">{team.rankings.wins}V</span>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        ) : (
          <div className="card p-16 text-center">
            <Users size={40} className="text-zinc-700 mx-auto mb-4" />
            <h2 className="font-display font-700 text-xl text-white uppercase mb-2">Sin equipos</h2>
            <p className="text-zinc-500 text-sm">No hay equipos que coincidan con la búsqueda.</p>
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
