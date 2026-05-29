'use client'
import { useRouter, useSearchParams } from 'next/navigation'
import { cn } from '@/lib/utils'

const STATUSES = [
  { value: '',         label: 'Todos' },
  { value: 'open',     label: 'Abiertos' },
  { value: 'ongoing',  label: 'En curso' },
  { value: 'finished', label: 'Finalizados' },
]

const CATEGORIES = ['Masculino', 'Femenino', 'Mixto', 'Sub-18']

export function TournamentFilters({ cities }: { cities: string[] }) {
  const router     = useRouter()
  const params     = useSearchParams()
  const status     = params.get('status') ?? ''
  const city       = params.get('city') ?? ''
  const category   = params.get('category') ?? ''

  const update = (key: string, value: string) => {
    const p = new URLSearchParams(params.toString())
    if (value) p.set(key, value)
    else p.delete(key)
    router.push(`/torneos?${p.toString()}`)
  }

  const hasFilters = status || city || category

  return (
    <div className="flex flex-wrap items-center gap-3 mb-8">
      {/* Status pills */}
      <div className="flex gap-1.5 flex-wrap">
        {STATUSES.map(s => (
          <button
            key={s.value}
            onClick={() => update('status', s.value)}
            className={cn(
              'px-4 py-2 rounded-full text-sm font-500 transition-all border',
              status === s.value
                ? 'bg-brand-orange text-white border-brand-orange shadow-glow-orange'
                : 'bg-brand-card border-brand-border text-zinc-400 hover:text-white hover:border-zinc-500',
            )}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* City select */}
      {cities.length > 0 && (
        <select
          value={city}
          onChange={e => update('city', e.target.value)}
          className="bg-brand-card border border-brand-border rounded-full px-4 py-2
                     text-sm text-zinc-400 outline-none hover:border-zinc-500
                     focus:border-brand-orange/50 transition-colors cursor-pointer"
        >
          <option value="">Todas las ciudades</option>
          {cities.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      )}

      {/* Category select */}
      <select
        value={category}
        onChange={e => update('category', e.target.value)}
        className="bg-brand-card border border-brand-border rounded-full px-4 py-2
                   text-sm text-zinc-400 outline-none hover:border-zinc-500
                   focus:border-brand-orange/50 transition-colors cursor-pointer"
      >
        <option value="">Todas las categorías</option>
        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
      </select>

      {/* Clear */}
      {hasFilters && (
        <button
          onClick={() => router.push('/torneos')}
          className="px-3 py-2 rounded-full text-xs text-zinc-500 hover:text-white
                     border border-brand-border hover:border-zinc-500 transition-all"
        >
          Limpiar filtros ✕
        </button>
      )}
    </div>
  )
}
