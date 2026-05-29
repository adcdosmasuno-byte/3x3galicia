'use client'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Trophy, ChevronRight } from 'lucide-react'

type BracketMatch = {
  id:     string
  teamA:  string | null
  teamB:  string | null
  scoreA: number
  scoreB: number
  status: 'scheduled' | 'live' | 'finished' | 'pending'
  round:  string
}

type Round = { label: string; matches: BracketMatch[] }

interface Props {
  rounds:   Round[]
  category: string
}

function MatchCard({ match, isLast }: { match: BracketMatch; isLast?: boolean }) {
  const winA = match.status === 'finished' && match.scoreA > match.scoreB
  const winB = match.status === 'finished' && match.scoreB > match.scoreA

  return (
    <div className={cn(
      'card overflow-hidden w-44 shrink-0 transition-all',
      match.status === 'live' && 'border-red-500/40 shadow-[0_0_20px_rgba(239,68,68,0.15)]',
      match.status === 'finished' && 'border-brand-orange/20',
    )}>
      {/* Status bar */}
      {match.status === 'live' && (
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-red-950/60 border-b border-red-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
          <span className="text-red-400 text-[10px] font-display font-700 uppercase tracking-wider">En vivo</span>
        </div>
      )}

      {/* Team A */}
      <div className={cn(
        'flex items-center justify-between px-3 py-2.5 border-b border-brand-border',
        winA && 'bg-brand-orange/5',
      )}>
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-5 h-5 rounded bg-brand-orange/20 flex items-center justify-center
                          text-brand-orange font-display font-700 text-[9px] shrink-0">
            {match.teamA ? match.teamA.slice(0,2).toUpperCase() : '?'}
          </div>
          <span className={cn(
            'text-xs font-body font-500 truncate',
            match.teamA ? (winA ? 'text-white font-700' : 'text-zinc-300') : 'text-zinc-600 italic',
          )}>
            {match.teamA ?? 'Por determinar'}
          </span>
        </div>
        <div className="flex items-center gap-1 ml-2 shrink-0">
          {winA && <Trophy size={9} className="text-amber-400" />}
          <span className={cn(
            'font-display font-800 text-sm tabular-nums',
            winA ? 'text-brand-orange' : 'text-zinc-400',
          )}>
            {match.status !== 'scheduled' ? match.scoreA : '–'}
          </span>
        </div>
      </div>

      {/* Team B */}
      <div className={cn(
        'flex items-center justify-between px-3 py-2.5',
        winB && 'bg-brand-orange/5',
      )}>
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-5 h-5 rounded bg-brand-blue/20 flex items-center justify-center
                          text-brand-blue font-display font-700 text-[9px] shrink-0">
            {match.teamB ? match.teamB.slice(0,2).toUpperCase() : '?'}
          </div>
          <span className={cn(
            'text-xs font-body font-500 truncate',
            match.teamB ? (winB ? 'text-white font-700' : 'text-zinc-300') : 'text-zinc-600 italic',
          )}>
            {match.teamB ?? 'Por determinar'}
          </span>
        </div>
        <div className="flex items-center gap-1 ml-2 shrink-0">
          {winB && <Trophy size={9} className="text-amber-400" />}
          <span className={cn(
            'font-display font-800 text-sm tabular-nums',
            winB ? 'text-brand-orange' : 'text-zinc-400',
          )}>
            {match.status !== 'scheduled' ? match.scoreB : '–'}
          </span>
        </div>
      </div>
    </div>
  )
}

export function BracketViewer({ rounds, category }: Props) {
  const [activeRound, setActiveRound] = useState(0)

  return (
    <div className="space-y-6">
      {/* Category header */}
      <div className="flex items-center gap-3">
        <div className="w-1 h-8 rounded-full bg-brand-orange" />
        <h3 className="font-display font-700 text-white text-xl uppercase">{category}</h3>
      </div>

      {/* Round tabs (mobile) */}
      <div className="flex gap-2 overflow-x-auto pb-2 md:hidden">
        {rounds.map((round, i) => (
          <button key={i} onClick={() => setActiveRound(i)}
                  className={cn(
                    'px-4 py-2 rounded-lg text-sm font-display font-700 uppercase shrink-0 transition-all',
                    activeRound === i
                      ? 'bg-brand-orange text-white'
                      : 'bg-brand-card border border-brand-border text-zinc-400 hover:text-white',
                  )}>
            {round.label}
          </button>
        ))}
      </div>

      {/* Desktop: full bracket scroll */}
      <div className="hidden md:flex gap-8 overflow-x-auto pb-6">
        {rounds.map((round, ri) => (
          <div key={ri} className="flex flex-col shrink-0">
            {/* Round label */}
            <div className="text-center mb-4">
              <span className="text-xs font-display font-700 uppercase tracking-widest text-zinc-500 px-3">
                {round.label}
              </span>
            </div>

            {/* Matches with connectors */}
            <div className="flex flex-col gap-4">
              {round.matches.map((match, mi) => (
                <div key={match.id} className="flex items-center gap-2">
                  <MatchCard match={match} />
                  {ri < rounds.length - 1 && (
                    <ChevronRight size={16} className="text-zinc-700 shrink-0" />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Mobile: single round view */}
      <div className="md:hidden grid gap-3">
        {rounds[activeRound]?.matches.map(match => (
          <MatchCard key={match.id} match={match} />
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 pt-2 border-t border-brand-border">
        {[
          { color: 'bg-zinc-600',       label: 'Programado' },
          { color: 'bg-red-500 animate-pulse', label: 'En vivo' },
          { color: 'bg-brand-orange',   label: 'Finalizado' },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-1.5 text-xs text-zinc-500">
            <div className={`w-2 h-2 rounded-full ${color}`} />
            {label}
          </div>
        ))}
      </div>
    </div>
  )
}
