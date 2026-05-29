import Link from 'next/link'
import { formatDate, STATUS_LABELS } from '@/lib/utils'
import { MapPin, Calendar, Users, ArrowRight, Trophy } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Tournament {
  id: string
  slug: string
  name: string
  city: string
  date_start: string
  date_end?: string
  categories: string[]
  status: string
  max_teams: number
  banner_url?: string
  registrations?: { count: number }[]
}

interface Props {
  tournament: Tournament
  finished?: boolean
  compact?: boolean
}

export function TournamentCard({ tournament: t, finished, compact }: Props) {
  const status     = STATUS_LABELS[t.status] ?? { label: t.status, color: 'text-zinc-400 bg-zinc-800' }
  const regCount   = t.registrations?.[0]?.count ?? 0
  const pct        = Math.min((regCount / t.max_teams) * 100, 100)
  const isLive     = t.status === 'ongoing'

  return (
    <Link
      href={`/torneos/${t.id}`}
      className={cn(
        'card-hover group flex flex-col gap-4 p-6 relative overflow-hidden',
        finished && 'opacity-70 hover:opacity-100',
      )}
    >
      {/* Live glow */}
      {isLive && (
        <div className="absolute inset-0 bg-red-500/5 pointer-events-none" />
      )}

      {/* Banner strip */}
      {t.banner_url && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-orange to-brand-blue" />
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className={cn(
            'font-display font-700 text-white text-xl leading-tight truncate',
            'group-hover:text-brand-orange transition-colors',
          )}>
            {t.name}
          </h3>
          <div className="flex items-center gap-1.5 mt-1 text-zinc-500 text-sm">
            <MapPin size={12} />
            {t.city}
          </div>
        </div>

        <span className={cn('badge text-xs shrink-0', status.color)}>
          {isLive && <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse mr-1" />}
          {status.label}
        </span>
      </div>

      {/* Date */}
      <div className="flex items-center gap-2 text-sm text-zinc-400">
        <Calendar size={13} className="text-brand-orange shrink-0" />
        {formatDate(t.date_start)}
        {t.date_end && t.date_end !== t.date_start && (
          <> — {formatDate(t.date_end)}</>
        )}
      </div>

      {/* Categories */}
      <div className="flex flex-wrap gap-1.5">
        {t.categories?.map(c => (
          <span key={c}
                className="text-xs px-2 py-0.5 rounded-md bg-brand-blue/10 text-brand-blue border border-brand-blue/20">
            {c}
          </span>
        ))}
      </div>

      {/* Capacity bar */}
      {!finished && (
        <div className="mt-auto space-y-1.5">
          <div className="flex justify-between items-center text-xs">
            <span className="text-zinc-500 flex items-center gap-1">
              <Users size={11} /> Equipos
            </span>
            <span className={cn(
              'font-display font-700',
              pct >= 100 ? 'text-red-400' : pct >= 75 ? 'text-amber-400' : 'text-white',
            )}>
              {regCount}/{t.max_teams}
            </span>
          </div>
          <div className="h-1.5 bg-brand-muted rounded-full overflow-hidden">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-500',
                pct >= 100 ? 'bg-red-500' :
                pct >= 75  ? 'bg-amber-400' :
                'bg-gradient-to-r from-brand-orange to-brand-orangeL',
              )}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      )}

      {finished && (
        <div className="mt-auto flex items-center gap-2 text-xs text-zinc-600">
          <Trophy size={11} className="text-brand-orange" />
          Ver resultados
        </div>
      )}

      <div className="flex items-center gap-1 text-xs text-brand-orange font-500 mt-1">
        Ver detalles <ArrowRight size={12} />
      </div>
    </Link>
  )
}
