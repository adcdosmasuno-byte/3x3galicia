import { createClient } from '@/lib/supabase/server'
import { Navbar } from '@/components/shared/Navbar'
import { Footer } from '@/components/shared/Footer'
import { pointsToRank } from '@/lib/utils'
import Link from 'next/link'
import { Trophy, MapPin, ChevronRight, BarChart2 } from 'lucide-react'

export const revalidate = 300

export default async function RankingPage() {
  const supabase = await createClient()
  const { data: rankings } = await supabase
    .from('rankings')
    .select('*, teams(id, name, logo_url, city, slug)')
    .order('points', { ascending: false })
    .limit(50)

  return (
    <div className="min-h-screen bg-brand-black">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        {/* Header */}
        <div className="mb-10">
          <p className="text-brand-orange font-body font-500 text-sm uppercase tracking-widest mb-2">Temporada 2026</p>
          <h1 className="font-display font-800 text-4xl text-white uppercase mb-2">Ranking circuito</h1>
          <p className="text-zinc-500">Clasificación acumulada por puntos FIBA 3x3</p>
        </div>

        {/* Podium top 3 */}
        {rankings && rankings.length >= 3 && (
          <div className="grid grid-cols-3 gap-3 mb-10">
            {[rankings[1], rankings[0], rankings[2]].map((r, i) => {
              const actualRank = i === 0 ? 2 : i === 1 ? 1 : 3
              const heights    = ['h-24', 'h-32', 'h-20']
              const colors     = [
                'border-zinc-400/30 bg-zinc-400/5',
                'border-amber-400/40 bg-amber-400/10',
                'border-orange-700/30 bg-orange-700/5',
              ]
              const textColors = ['text-zinc-300', 'text-amber-400', 'text-orange-600']

              return (
                <div key={r?.id} className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 rounded-2xl bg-brand-orange/10 border border-brand-orange/20
                                  flex items-center justify-center font-display font-800 text-brand-orange">
                    {r?.teams?.name?.slice(0,2).toUpperCase()}
                  </div>
                  <div className="text-center">
                    <div className="font-display font-700 text-white text-sm truncate max-w-[100px]">
                      {r?.teams?.name}
                    </div>
                    <div className={`font-display font-800 text-lg ${textColors[i]}`}>{r?.points} pts</div>
                  </div>
                  <div className={`w-full ${heights[i]} rounded-t-xl border ${colors[i]} flex items-center justify-center`}>
                    <span className={`font-display font-900 text-3xl ${textColors[i]}`}>#{actualRank}</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Full table */}
        <div className="card overflow-hidden">
          <div className="px-6 py-3 border-b border-brand-border grid grid-cols-12 gap-2 text-xs text-zinc-600 uppercase tracking-wider font-display font-700">
            <span className="col-span-1">#</span>
            <span className="col-span-5">Equipo</span>
            <span className="col-span-2 text-center hidden sm:block">PJ</span>
            <span className="col-span-2 text-center hidden sm:block">V</span>
            <span className="col-span-2 text-right">Pts</span>
          </div>

          {rankings?.map((r, i) => (
            <Link key={r.id} href={`/equipos/${r.teams?.slug}`}
                  className="px-6 py-4 border-b border-brand-border last:border-0
                             grid grid-cols-12 gap-2 items-center
                             hover:bg-white/5 transition-colors group">
              {/* Rank */}
              <div className="col-span-1">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center font-display font-800 text-xs
                  ${i === 0 ? 'bg-amber-400/20 text-amber-400 border border-amber-400/30' :
                    i === 1 ? 'bg-zinc-400/20 text-zinc-300 border border-zinc-400/30' :
                    i === 2 ? 'bg-orange-700/20 text-orange-600 border border-orange-700/30' :
                    'text-zinc-600'}`}>
                  {i + 1}
                </div>
              </div>

              {/* Team */}
              <div className="col-span-5 flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-brand-orange/10 border border-brand-orange/20
                                flex items-center justify-center font-display font-700 text-brand-orange text-xs shrink-0">
                  {r.teams?.name?.slice(0,2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="font-display font-700 text-white group-hover:text-brand-orange transition-colors truncate">
                    {r.teams?.name}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-zinc-600">
                    <MapPin size={10} />
                    <span className="truncate">{r.teams?.city}</span>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="col-span-2 text-center hidden sm:block">
                <span className="font-body text-sm text-zinc-400">{r.tournaments}</span>
              </div>
              <div className="col-span-2 text-center hidden sm:block">
                <span className="font-body text-sm text-zinc-400">{r.wins}</span>
              </div>

              {/* Points + tier */}
              <div className="col-span-4 sm:col-span-2 flex items-center justify-end gap-2">
                <span className={`hidden sm:inline badge text-[10px] ${
                  pointsToRank(r.points) === 'Elite' ? 'text-amber-400 bg-amber-900/30' :
                  pointsToRank(r.points) === 'Pro'   ? 'text-brand-orange bg-brand-orange/10' :
                  'text-zinc-400 bg-zinc-800'
                }`}>
                  {pointsToRank(r.points)}
                </span>
                <span className="font-display font-800 text-brand-orange text-lg">{r.points}</span>
              </div>
            </Link>
          ))}

          {(!rankings || rankings.length === 0) && (
            <div className="py-16 text-center">
              <BarChart2 size={36} className="text-zinc-700 mx-auto mb-3" />
              <p className="text-zinc-500 text-sm">El ranking se actualizará cuando terminen los primeros partidos.</p>
            </div>
          )}
        </div>

        {/* FIBA system explanation */}
        <div className="mt-8 card p-6">
          <h3 className="font-display font-700 text-white uppercase mb-3 flex items-center gap-2">
            <Trophy size={16} className="text-brand-orange" /> Sistema de puntos
          </h3>
          <div className="grid sm:grid-cols-3 gap-4 text-sm text-zinc-400">
            <div className="space-y-1">
              <div className="text-white font-500">Por victoria</div>
              <div className="flex justify-between"><span>1ª posición</span><span className="text-brand-orange font-700">100 pts</span></div>
              <div className="flex justify-between"><span>2ª posición</span><span className="text-brand-orange font-700">70 pts</span></div>
              <div className="flex justify-between"><span>3ª posición</span><span className="text-brand-orange font-700">50 pts</span></div>
            </div>
            <div className="space-y-1">
              <div className="text-white font-500">Por participación</div>
              <div className="flex justify-between"><span>Top 8</span><span className="text-brand-orange font-700">30 pts</span></div>
              <div className="flex justify-between"><span>Top 16</span><span className="text-brand-orange font-700">10 pts</span></div>
            </div>
            <div className="space-y-1">
              <div className="text-white font-500">Niveles</div>
              <div className="flex justify-between"><span>Elite</span><span className="text-amber-400 font-700">1000+ pts</span></div>
              <div className="flex justify-between"><span>Pro</span><span className="text-brand-orange font-700">600+ pts</span></div>
              <div className="flex justify-between"><span>Semi</span><span className="text-zinc-300 font-700">300+ pts</span></div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
