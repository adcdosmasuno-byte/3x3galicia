'use client'
import { useState, useTransition } from 'react'
import { generateBracket, type BracketType } from '@/lib/actions/brackets'
import { cn } from '@/lib/utils'
import { Zap, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react'

interface Props {
  tournamentId: string
  category:     string
  teamCount:    number
}

const TYPES: { value: BracketType; label: string; desc: string }[] = [
  { value: 'single_elim',      label: 'Eliminación directa', desc: 'Pierde y quedas fuera' },
  { value: 'groups',           label: 'Grupos',              desc: 'Todos contra todos en grupos' },
  { value: 'groups_then_elim', label: 'Grupos + playoffs',   desc: 'Fase de grupos y eliminatorias' },
]

export function GenerateBracketButton({ tournamentId, category, teamCount }: Props) {
  const [type, setType]         = useState<BracketType>('single_elim')
  const [status, setStatus]     = useState<'idle' | 'ok' | 'err'>('idle')
  const [errMsg, setErrMsg]     = useState('')
  const [isPending, start]      = useTransition()

  const handle = () => {
    setStatus('idle')
    start(async () => {
      const res = await generateBracket(tournamentId, category, type)
      if (res?.error) { setStatus('err'); setErrMsg(res.error) }
      else            { setStatus('ok') }
    })
  }

  return (
    <div className="space-y-3">
      {/* Type selector */}
      <div className="space-y-1.5">
        {TYPES.map(t => (
          <label key={t.value}
                 className={cn(
                   'flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all',
                   type === t.value
                     ? 'border-brand-orange/40 bg-brand-orange/5'
                     : 'border-brand-border hover:border-zinc-500',
                 )}>
            <input type="radio" name={`type-${category}`} value={t.value}
                   checked={type === t.value} onChange={() => setType(t.value)}
                   className="mt-0.5 accent-orange-500" />
            <div>
              <div className="text-sm font-500 text-white">{t.label}</div>
              <div className="text-xs text-zinc-500">{t.desc}</div>
            </div>
          </label>
        ))}
      </div>

      {/* Feedback */}
      {status === 'ok' && (
        <div className="flex items-center gap-2 text-xs text-emerald-400 py-1">
          <CheckCircle size={13} /> Bracket generado correctamente
        </div>
      )}
      {status === 'err' && (
        <div className="flex items-center gap-2 text-xs text-red-400 py-1">
          <AlertCircle size={13} /> {errMsg}
        </div>
      )}

      <button onClick={handle} disabled={isPending}
              className="btn-primary w-full py-2.5 text-sm flex items-center justify-center gap-2">
        {isPending ? (
          <><RefreshCw size={14} className="animate-spin" /> Generando...</>
        ) : (
          <><Zap size={14} /> Generar bracket</>
        )}
      </button>

      <p className="text-xs text-zinc-600">
        ⚠ Regenerar el bracket eliminará los partidos existentes de esta categoría.
      </p>
    </div>
  )
}
