'use client'
import { useTransition } from 'react'
import { updateTournamentStatus } from '@/lib/actions/tournaments'
import { cn } from '@/lib/utils'
import { CheckCircle } from 'lucide-react'

const FLOW = [
  { value: 'draft',     label: 'Borrador',    desc: 'No visible públicamente' },
  { value: 'open',      label: 'Abierto',     desc: 'Inscripciones abiertas' },
  { value: 'full',      label: 'Completo',    desc: 'Sin plazas disponibles' },
  { value: 'ongoing',   label: 'En curso',    desc: 'Torneo en juego' },
  { value: 'finished',  label: 'Finalizado',  desc: 'Torneo terminado' },
  { value: 'cancelled', label: 'Cancelado',   desc: 'Torneo cancelado' },
]

const NEXT: Record<string, string[]> = {
  draft:     ['open', 'cancelled'],
  open:      ['full', 'ongoing', 'cancelled'],
  full:      ['open', 'ongoing', 'cancelled'],
  ongoing:   ['finished', 'cancelled'],
  finished:  [],
  cancelled: [],
}

const COLORS: Record<string, string> = {
  draft:     'border-zinc-600 text-zinc-400 bg-zinc-800/40',
  open:      'border-emerald-500/40 text-emerald-400 bg-emerald-900/20',
  full:      'border-amber-500/40 text-amber-400 bg-amber-900/20',
  ongoing:   'border-red-500/40 text-red-400 bg-red-900/20',
  finished:  'border-brand-orange/40 text-brand-orange bg-brand-orange/10',
  cancelled: 'border-zinc-600 text-zinc-600 bg-zinc-900/20',
}

export function TournamentStatusControl({ id, currentStatus }: { id: string; currentStatus: string }) {
  const [isPending, start] = useTransition()
  const available          = NEXT[currentStatus] ?? []
  const current            = FLOW.find(f => f.value === currentStatus)

  const change = (status: string) => {
    start(async () => { await updateTournamentStatus(id, status) })
  }

  return (
    <div className="space-y-4">
      {/* Current */}
      <div className="flex items-center gap-3">
        <span className="text-sm text-zinc-500">Estado actual:</span>
        <span className={cn('badge text-sm px-3 py-1 border', COLORS[currentStatus])}>
          {currentStatus === 'ongoing' && <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse mr-1.5" />}
          {current?.label}
        </span>
        <span className="text-xs text-zinc-600">{current?.desc}</span>
      </div>

      {/* Transitions */}
      {available.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <span className="text-xs text-zinc-600 self-center">Cambiar a:</span>
          {available.map(s => {
            const item = FLOW.find(f => f.value === s)!
            return (
              <button
                key={s}
                onClick={() => change(s)}
                disabled={isPending}
                className={cn(
                  'flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-500 border transition-all active:scale-95 disabled:opacity-50',
                  COLORS[s],
                  'hover:opacity-90',
                )}
              >
                <CheckCircle size={13} />
                {item.label}
              </button>
            )
          })}
        </div>
      )}

      {available.length === 0 && (
        <p className="text-xs text-zinc-600 italic">Este estado es final y no puede modificarse.</p>
      )}
    </div>
  )
}
