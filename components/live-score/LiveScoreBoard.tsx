'use client'
import { useEffect, useRef, useState, useTransition } from 'react'
import { createClient } from '@/lib/supabase/client'
import { updateScore, finishMatch, startMatch } from '@/lib/actions/matches'
import { cn } from '@/lib/utils'
import { Trophy, Timer, Share2, Camera } from 'lucide-react'
import html2canvas from 'html2canvas'

type Team = { id: string; name: string; logo_url: string | null }
type Match = {
  id: string; score_a: number; score_b: number; status: string
  team_a: Team; team_b: Team; round: string | null; court: string | null
  tournament: { name: string }
}

interface Props {
  match: Match
  isAdmin?: boolean
}

export function LiveScoreBoard({ match: initial, isAdmin = false }: Props) {
  const [match, setMatch]         = useState(initial)
  const [popA, setPopA]           = useState(false)
  const [popB, setPopB]           = useState(false)
  const [isPending, startTransition] = useTransition()
  const boardRef                  = useRef<HTMLDivElement>(null)
  const supabase                  = createClient()

  // ── Realtime subscription ─────────────────────────────────────────────────
  useEffect(() => {
    const channel = supabase
      .channel(`match:${match.id}`)
      .on('postgres_changes', {
        event: 'UPDATE', schema: 'public', table: 'matches',
        filter: `id=eq.${match.id}`,
      }, payload => {
        setMatch(prev => ({ ...prev, ...payload.new }))
        // Trigger pop animation on score change
        if (payload.new.score_a !== match.score_a) triggerPop('a')
        if (payload.new.score_b !== match.score_b) triggerPop('b')
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [match.id])

  const triggerPop = (team: 'a' | 'b') => {
    if (team === 'a') { setPopA(true); setTimeout(() => setPopA(false), 400) }
    else              { setPopB(true); setTimeout(() => setPopB(false), 400) }
  }

  const handleScore = (team: 'a' | 'b', pts: 1 | 2) => {
    triggerPop(team)
    startTransition(async () => { await updateScore(match.id, team, pts) })
  }

  const handleFinish = () => {
    startTransition(async () => { await finishMatch(match.id) })
  }

  const handleStart = () => {
    startTransition(async () => { await startMatch(match.id) })
  }

  const handleShare = async () => {
    if (!boardRef.current) return
    try {
      const canvas = await html2canvas(boardRef.current, {
        backgroundColor: '#111111', scale: 2,
      })
      const link    = document.createElement('a')
      link.download = `3x3galicia-${match.team_a.name}-vs-${match.team_b.name}.png`
      link.href     = canvas.toDataURL()
      link.click()
    } catch (e) { console.error('Share error:', e) }
  }

  const isLive     = match.status === 'live'
  const isFinished = match.status === 'finished'
  const winner     = isFinished
    ? (match.score_a > match.score_b ? 'a' : match.score_a < match.score_b ? 'b' : 'tie')
    : null

  return (
    <div className="space-y-4">
      {/* Main scoreboard */}
      <div ref={boardRef}
           className={cn(
             'card p-6 sm:p-8 relative overflow-hidden',
             isLive && 'border-red-500/30 shadow-[0_0_40px_rgba(239,68,68,0.1)]',
             isFinished && 'border-brand-orange/20',
           )}>
        {/* Background glow */}
        <div className="absolute inset-0 bg-gradient-mesh opacity-30 pointer-events-none" />

        {/* Header */}
        <div className="relative flex items-center justify-between mb-6">
          <div>
            <div className="text-xs text-zinc-500 uppercase tracking-widest">
              {match.tournament?.name}
            </div>
            {match.round && (
              <div className="text-sm font-display font-700 text-white uppercase">{match.round}</div>
            )}
          </div>

          {isLive && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full
                            bg-red-950/60 border border-red-500/30">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-red-400 text-xs font-display font-700 uppercase tracking-widest">En vivo</span>
            </div>
          )}
          {isFinished && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-orange/10 border border-brand-orange/20">
              <Trophy size={12} className="text-brand-orange" />
              <span className="text-brand-orange text-xs font-display font-700 uppercase tracking-widest">Final</span>
            </div>
          )}
          {match.status === 'scheduled' && (
            <span className="text-xs text-zinc-500 px-3 py-1.5 rounded-full border border-brand-border">
              Programado
            </span>
          )}
        </div>

        {/* Score display */}
        <div className="relative grid grid-cols-3 items-center gap-4">
          {/* Team A */}
          <div className={cn(
            'text-center transition-all',
            winner === 'a' && 'opacity-100',
            winner === 'b' && 'opacity-40',
          )}>
            <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-2xl bg-brand-orange/10 border border-brand-orange/20
                            flex items-center justify-center mx-auto mb-3 font-display font-800 text-brand-orange text-xl sm:text-2xl">
              {match.team_a.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="font-display font-700 text-white text-sm sm:text-base leading-tight">
              {match.team_a.name}
            </div>
            {winner === 'a' && (
              <div className="mt-1 flex items-center justify-center gap-1 text-amber-400 text-xs">
                <Trophy size={10} /> GANADOR
              </div>
            )}
          </div>

          {/* Scores */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-3 sm:gap-5">
              <span className={cn(
                'score-number text-5xl sm:text-7xl tabular-nums transition-all',
                popA && 'score-pop text-brand-orange',
                !popA && (winner === 'a' ? 'text-brand-orange' : 'text-white'),
              )}>
                {match.score_a}
              </span>
              <span className="text-zinc-600 font-display font-400 text-2xl sm:text-3xl">–</span>
              <span className={cn(
                'score-number text-5xl sm:text-7xl tabular-nums transition-all',
                popB && 'score-pop text-brand-blue',
                !popB && (winner === 'b' ? 'text-brand-orange' : 'text-white'),
              )}>
                {match.score_b}
              </span>
            </div>

            {match.court && (
              <div className="mt-2 text-xs text-zinc-600">
                Pista {match.court}
              </div>
            )}
          </div>

          {/* Team B */}
          <div className={cn(
            'text-center transition-all',
            winner === 'b' && 'opacity-100',
            winner === 'a' && 'opacity-40',
          )}>
            <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-2xl bg-brand-blue/10 border border-brand-blue/20
                            flex items-center justify-center mx-auto mb-3 font-display font-800 text-brand-blue text-xl sm:text-2xl">
              {match.team_b.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="font-display font-700 text-white text-sm sm:text-base leading-tight">
              {match.team_b.name}
            </div>
            {winner === 'b' && (
              <div className="mt-1 flex items-center justify-center gap-1 text-amber-400 text-xs">
                <Trophy size={10} /> GANADOR
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Admin controls */}
      {isAdmin && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Team A buttons */}
          <div className="card p-4 space-y-3">
            <div className="text-xs text-zinc-500 uppercase tracking-wider font-display font-700">
              {match.team_a.name}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleScore('a', 1)}
                disabled={!isLive || isPending}
                className="py-4 rounded-xl font-display font-800 text-2xl
                           bg-brand-orange/10 hover:bg-brand-orange/20 text-brand-orange
                           border border-brand-orange/20 hover:border-brand-orange/40
                           transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed">
                +1
              </button>
              <button
                onClick={() => handleScore('a', 2)}
                disabled={!isLive || isPending}
                className="py-4 rounded-xl font-display font-800 text-2xl
                           bg-brand-orange hover:bg-brand-orangeL text-white
                           shadow-glow-orange transition-all active:scale-95
                           disabled:opacity-40 disabled:cursor-not-allowed">
                +2
              </button>
            </div>
          </div>

          {/* Team B buttons */}
          <div className="card p-4 space-y-3">
            <div className="text-xs text-zinc-500 uppercase tracking-wider font-display font-700">
              {match.team_b.name}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleScore('b', 1)}
                disabled={!isLive || isPending}
                className="py-4 rounded-xl font-display font-800 text-2xl
                           bg-brand-blue/10 hover:bg-brand-blue/20 text-brand-blue
                           border border-brand-blue/20 hover:border-brand-blue/40
                           transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed">
                +1
              </button>
              <button
                onClick={() => handleScore('b', 2)}
                disabled={!isLive || isPending}
                className="py-4 rounded-xl font-display font-800 text-2xl
                           bg-brand-blue hover:bg-brand-blueD text-white
                           shadow-glow-blue transition-all active:scale-95
                           disabled:opacity-40 disabled:cursor-not-allowed">
                +2
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Match controls */}
      {isAdmin && (
        <div className="flex gap-3">
          {match.status === 'scheduled' && (
            <button onClick={handleStart} disabled={isPending}
                    className="btn-primary flex-1 flex items-center justify-center gap-2">
              <Timer size={16} /> Iniciar partido
            </button>
          )}
          {isLive && (
            <button onClick={handleFinish} disabled={isPending}
                    className="btn-secondary flex-1 flex items-center justify-center gap-2 border-red-500/30 text-red-400 hover:border-red-500/60">
              <Trophy size={16} /> Finalizar partido
            </button>
          )}
          <button onClick={handleShare}
                  className="btn-ghost px-4 flex items-center gap-2 border border-brand-border rounded-lg">
            <Camera size={16} />
            <span className="hidden sm:inline">Exportar</span>
          </button>
        </div>
      )}
    </div>
  )
}
