import { getMVPRanking, getMVPGlobal } from '@/lib/actions/mvp'
import { Star, Trophy, BarChart2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export async function MVPRanking({ tournamentId }: { tournamentId: string }) {
  const ranking = await getMVPRanking(tournamentId)

  if (!ranking.length) {
    return (
      <div className="text-center py-8 text-zinc-500 text-sm">
        <Star size={28} className="text-zinc-700 mx-auto mb-2" />
        Aún no hay votos. ¡Sé el primero en votar!
      </div>
    )
  }

  const totalVotes = ranking.reduce((s, r) => s + r.votes, 0)

  return (
    <div className="space-y-2">
      {ranking.map((r, i) => {
        const pct     = Math.round((r.votes / totalVotes) * 100)
        const isFirst = i === 0

        return (
          <div key={r.player?.id}
               className={cn(
                 'flex items-center gap-3 p-3.5 rounded-xl border transition-all',
                 isFirst
                   ? 'border-amber-400/30 bg-amber-400/5'
                   : 'border-brand-border bg-brand-darker',
               )}>
            {/* Rank */}
            <div className={cn(
              'w-7 h-7 rounded-full flex items-center justify-center font-display font-800 text-xs shrink-0',
              i === 0 ? 'bg-amber-400/20 text-amber-400' :
              i === 1 ? 'bg-zinc-400/20 text-zinc-300' :
              i === 2 ? 'bg-orange-700/20 text-orange-600' :
              'text-zinc-600',
            )}>
              {i === 0 ? <Trophy size={12} /> : i + 1}
            </div>

            {/* Player */}
            <div className="flex-1 min-w-0">
              <div className={cn(
                'font-display font-700 text-sm',
                isFirst ? 'text-white' : 'text-zinc-300',
              )}>
                {r.player?.full_name}
                {r.player?.number && (
                  <span className="text-zinc-500 font-normal ml-1.5">#{r.player.number}</span>
                )}
              </div>
              <div className="text-xs text-zinc-600">{(r.player as any)?.teams?.name}</div>
            </div>

            {/* Bar + count */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="w-20 hidden sm:block">
                <div className="h-1.5 bg-brand-muted rounded-full overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all',
                      isFirst ? 'bg-amber-400' : 'bg-zinc-500',
                    )}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
              <div className="text-right">
                <div className={cn(
                  'font-display font-800 text-sm',
                  isFirst ? 'text-amber-400' : 'text-zinc-400',
                )}>
                  {r.votes}
                </div>
                <div className="text-[10px] text-zinc-600">{pct}%</div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export async function MVPGlobalRanking() {
  const players = await getMVPGlobal()

  if (!players.length) {
    return (
      <div className="text-center py-8 text-zinc-500 text-sm">
        <BarChart2 size={28} className="text-zinc-700 mx-auto mb-2" />
        No hay datos de MVPs aún.
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {players.map((p, i) => (
        <div key={p.id} className="flex items-center gap-3 p-4 card">
          <div className={cn(
            'w-8 h-8 rounded-full flex items-center justify-center font-display font-800 text-xs shrink-0',
            i === 0 ? 'bg-amber-400/20 text-amber-400 border border-amber-400/30' :
            i === 1 ? 'bg-zinc-400/20 text-zinc-300 border border-zinc-400/30' :
            i === 2 ? 'bg-orange-700/20 text-orange-600 border border-orange-700/30' :
            'text-zinc-600',
          )}>
            {i + 1}
          </div>

          <div className="flex-1 min-w-0">
            <div className="font-display font-700 text-white">{p.full_name}</div>
            <div className="text-xs text-zinc-500">{(p as any).teams?.name} · {(p as any).teams?.city}</div>
          </div>

          <div className="flex items-center gap-1.5">
            <Star size={14} className="text-amber-400" />
            <span className="font-display font-800 text-amber-400 text-lg">{p.total_mvps}</span>
            <span className="text-xs text-zinc-600">MVP{p.total_mvps !== 1 ? 's' : ''}</span>
          </div>
        </div>
      ))}
    </div>
  )
}
