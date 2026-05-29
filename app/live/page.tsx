import { getLiveMatches } from '@/lib/actions/matches'
import { Navbar } from '@/components/shared/Navbar'
import { LiveScoreBoard } from '@/components/live-score/LiveScoreBoard'
import { Zap } from 'lucide-react'

export const revalidate = 0

export default async function LivePage() {
  const matches = await getLiveMatches()

  return (
    <div className="min-h-screen bg-brand-black">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <h1 className="font-display font-800 text-3xl text-white uppercase">En Vivo</h1>
          {matches.length > 0 && (
            <span className="badge text-xs text-red-400 bg-red-900/30 border border-red-500/20">
              {matches.length} partido{matches.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        {matches.length === 0 ? (
          <div className="card p-16 text-center">
            <Zap size={40} className="text-zinc-700 mx-auto mb-4" />
            <h2 className="font-display font-700 text-white text-xl uppercase mb-2">
              Sin partidos en vivo
            </h2>
            <p className="text-zinc-500 text-sm">
              Cuando haya partidos activos aparecerán aquí en tiempo real.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {matches.map((match: any) => (
              <LiveScoreBoard key={match.id} match={match} isAdmin={false} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
