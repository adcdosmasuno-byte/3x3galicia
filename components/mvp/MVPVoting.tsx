'use client'
import { useState, useTransition } from 'react'
import { votarMVP } from '@/lib/actions/mvp'
import { cn } from '@/lib/utils'
import { Star, CheckCircle, Trophy, Users } from 'lucide-react'

interface Player {
  id:       string
  fullName: string
  number:   number | null
  teamName: string
  votes:    number
  totalVotes: number
}

interface Props {
  tournamentId: string
  players:      Player[]
  hasVoted?:    boolean
  isOpen?:      boolean
}

export function MVPVoting({ tournamentId, players, hasVoted: initialVoted = false, isOpen = true }: Props) {
  const [voted, setVoted]           = useState(initialVoted)
  const [selected, setSelected]     = useState<string | null>(null)
  const [votedFor, setVotedFor]     = useState<string | null>(null)
  const [error, setError]           = useState<string | null>(null)
  const [isPending, start]          = useTransition()
  const totalVotes                  = players.reduce((s, p) => s + p.votes, 0)

  const handleVote = () => {
    if (!selected) return
    setError(null)
    start(async () => {
      const res = await votarMVP(tournamentId, selected)
      if (res?.error) { setError(res.error); return }
      setVoted(true)
      setVotedFor(selected)
    })
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Star size={18} className="text-amber-400" />
          <h3 className="font-display font-700 text-white uppercase text-lg">Vota al MVP</h3>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-zinc-500">
          <Users size={12} />
          {totalVotes} voto{totalVotes !== 1 ? 's' : ''}
        </div>
      </div>

      {!isOpen && (
        <div className="text-center py-6 text-zinc-500 text-sm">
          La votación está cerrada.
        </div>
      )}

      {isOpen && (
        <>
          {error && (
            <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/30 text-sm text-red-300">
              {error}
            </div>
          )}

          {voted ? (
            <div className="text-center py-8">
              <div className="w-14 h-14 rounded-full bg-amber-400/20 border border-amber-400/30
                              flex items-center justify-center mx-auto mb-3">
                <CheckCircle size={28} className="text-amber-400" />
              </div>
              <p className="font-display font-700 text-white uppercase mb-1">¡Voto registrado!</p>
              <p className="text-zinc-500 text-sm">Gracias por participar.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {players.map(p => {
                const pct = totalVotes > 0 ? Math.round((p.votes / totalVotes) * 100) : 0
                return (
                  <button
                    key={p.id}
                    onClick={() => setSelected(p.id)}
                    disabled={isPending}
                    className={cn(
                      'w-full flex items-center gap-3 p-3.5 rounded-xl border transition-all text-left',
                      selected === p.id
                        ? 'border-amber-400/50 bg-amber-400/10'
                        : 'border-brand-border hover:border-zinc-500 bg-brand-darker',
                    )}
                  >
                    {/* Number */}
                    <div className={cn(
                      'w-8 h-8 rounded-lg flex items-center justify-center font-display font-800 text-sm shrink-0',
                      selected === p.id ? 'bg-amber-400/20 text-amber-400' : 'bg-brand-card text-zinc-500',
                    )}>
                      #{p.number ?? '?'}
                    </div>

                    {/* Name + team */}
                    <div className="flex-1 min-w-0">
                      <div className={cn(
                        'font-display font-700 text-sm',
                        selected === p.id ? 'text-white' : 'text-zinc-300',
                      )}>
                        {p.fullName}
                      </div>
                      <div className="text-xs text-zinc-600">{p.teamName}</div>
                    </div>

                    {/* Vote indicator */}
                    {selected === p.id && (
                      <Star size={16} className="text-amber-400 shrink-0" />
                    )}
                  </button>
                )
              })}

              <button
                onClick={handleVote}
                disabled={!selected || isPending}
                className={cn(
                  'w-full py-3.5 rounded-xl font-display font-700 uppercase tracking-wide text-sm transition-all',
                  selected
                    ? 'bg-amber-400 hover:bg-amber-300 text-black active:scale-95'
                    : 'bg-brand-card text-zinc-600 cursor-not-allowed border border-brand-border',
                )}
              >
                {isPending ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                    Enviando...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <Star size={14} /> Votar MVP
                  </span>
                )}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
