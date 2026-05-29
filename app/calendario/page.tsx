import { createClient } from '@/lib/supabase/server'
import { Navbar } from '@/components/shared/Navbar'
import { Footer } from '@/components/shared/Footer'
import Link from 'next/link'
import { formatDate, STATUS_LABELS, cn } from '@/lib/utils'
import { Calendar, MapPin, ChevronRight } from 'lucide-react'

export const revalidate = 300

export default async function CalendarioPage() {
  const supabase = await createClient()

  const { data: tournaments } = await supabase
    .from('tournaments')
    .select('*')
    .neq('status', 'draft')
    .neq('status', 'cancelled')
    .order('date_start', { ascending: true })

  // Agrupar por mes
  const byMonth: Record<string, typeof tournaments> = {}
  for (const t of tournaments ?? []) {
    const key = new Date(t.date_start).toLocaleDateString('es', { month: 'long', year: 'numeric' })
    if (!byMonth[key]) byMonth[key] = []
    byMonth[key]!.push(t)
  }

  return (
    <div className="min-h-screen bg-brand-black">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        <div className="mb-10">
          <p className="text-brand-orange font-500 text-sm uppercase tracking-widest mb-2">2026</p>
          <h1 className="font-display font-800 text-4xl text-white uppercase mb-2">Calendario</h1>
          <p className="text-zinc-500">Todos los torneos de la temporada</p>
        </div>

        {Object.keys(byMonth).length === 0 ? (
          <div className="card p-16 text-center">
            <Calendar size={40} className="text-zinc-700 mx-auto mb-4" />
            <p className="text-zinc-500 text-sm">No hay torneos programados aún.</p>
          </div>
        ) : (
          <div className="space-y-10">
            {Object.entries(byMonth).map(([month, ts]) => (
              <div key={month}>
                {/* Month header */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-1 h-6 rounded-full bg-brand-orange" />
                  <h2 className="font-display font-700 text-white text-xl uppercase tracking-wide">
                    {month}
                  </h2>
                  <div className="flex-1 h-px bg-brand-border" />
                </div>

                <div className="space-y-3">
                  {ts?.map(t => {
                    const status  = STATUS_LABELS[t.status]
                    const isLive  = t.status === 'ongoing'
                    const isPast  = t.status === 'finished'

                    return (
                      <Link
                        key={t.id}
                        href={`/torneos/${t.id}`}
                        className={cn(
                          'card-hover flex items-center gap-4 px-5 py-4 group',
                          isPast && 'opacity-60 hover:opacity-100',
                        )}
                      >
                        {/* Date block */}
                        <div className="w-12 shrink-0 text-center">
                          <div className="font-display font-800 text-2xl text-white leading-none">
                            {new Date(t.date_start).getDate()}
                          </div>
                          <div className="text-xs text-zinc-600 uppercase tracking-wider">
                            {new Date(t.date_start).toLocaleDateString('es', { month: 'short' })}
                          </div>
                        </div>

                        {/* Divider */}
                        <div className={cn(
                          'w-px self-stretch',
                          isLive ? 'bg-red-500' : isPast ? 'bg-zinc-700' : 'bg-brand-orange/40',
                        )} />

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="font-display font-700 text-white group-hover:text-brand-orange transition-colors truncate">
                              {t.name}
                            </span>
                            {isLive && (
                              <span className="flex items-center gap-1 text-xs text-red-400 shrink-0">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                                LIVE
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-3 text-xs text-zinc-500">
                            <span className="flex items-center gap-1"><MapPin size={10} />{t.city}</span>
                            {t.date_end && t.date_end !== t.date_start && (
                              <span>hasta {formatDate(t.date_end)}</span>
                            )}
                          </div>
                        </div>

                        {/* Categories */}
                        <div className="hidden sm:flex flex-wrap gap-1.5 max-w-32">
                          {t.categories?.slice(0, 2).map((c: string) => (
                            <span key={c}
                                  className="text-[10px] px-2 py-0.5 rounded bg-brand-blue/10 text-brand-blue border border-brand-blue/20">
                              {c}
                            </span>
                          ))}
                        </div>

                        {/* Status */}
                        <span className={cn('badge text-xs shrink-0 hidden sm:inline-flex', status.color)}>
                          {status.label}
                        </span>

                        <ChevronRight size={14} className="text-zinc-700 shrink-0" />
                      </Link>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
