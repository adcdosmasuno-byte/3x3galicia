import { createClient } from '@/lib/supabase/server'
import { Navbar } from '@/components/shared/Navbar'
import { Footer } from '@/components/shared/Footer'
import { TournamentCard } from '@/components/tournament/TournamentCard'
import { TournamentFilters } from '@/components/tournament/TournamentFilters'
import { Trophy } from 'lucide-react'

export const revalidate = 60

export default async function TorneosPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; city?: string; category?: string }>
}) {
  const { status, city, category } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('tournaments')
    .select('*, registrations(count)')
    .neq('status', 'draft')
    .order('date_start', { ascending: true })

  if (status)   query = query.eq('status', status)
  if (city)     query = query.ilike('city', `%${city}%`)
  if (category) query = query.contains('categories', [category])

  const { data: tournaments } = await query

  const { data: cities } = await supabase
    .from('tournaments').select('city').neq('status', 'draft').order('city')

  const uniqueCities = [...new Set(cities?.map((c: any) => c.city).filter(Boolean))]
  const upcoming  = tournaments?.filter((t: any) => t.status === 'open' || t.status === 'full') ?? []
  const ongoing   = tournaments?.filter((t: any) => t.status === 'ongoing') ?? []
  const finished  = tournaments?.filter((t: any) => t.status === 'finished') ?? []

  return (
    <div className="min-h-screen bg-brand-black">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        <div className="mb-10">
          <p className="text-brand-orange font-500 text-sm uppercase tracking-widest mb-2">Circuito 2026</p>
          <h1 className="font-display font-800 text-4xl text-white uppercase mb-2">Torneos</h1>
          <p className="text-zinc-500">Todos los torneos del circuito gallego de 3×3</p>
        </div>
        <TournamentFilters cities={uniqueCities as string[]} />
        {ongoing.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center gap-2 mb-5">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <h2 className="heading-section text-xl text-white">En curso ahora</h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {ongoing.map((t: any) => <TournamentCard key={t.id} tournament={t} />)}
            </div>
          </section>
        )}
        {upcoming.length > 0 && (
          <section className="mb-12">
            <h2 className="heading-section text-xl text-white mb-5">Próximos torneos</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {upcoming.map((t: any) => <TournamentCard key={t.id} tournament={t} />)}
            </div>
          </section>
        )}
        {finished.length > 0 && (
          <section>
            <h2 className="heading-section text-xl text-zinc-500 mb-5">Finalizados</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {finished.map((t: any) => <TournamentCard key={t.id} tournament={t} finished />)}
            </div>
          </section>
        )}
        {(!tournaments || tournaments.length === 0) && (
          <div className="card p-16 text-center">
            <Trophy size={40} className="text-zinc-700 mx-auto mb-4" />
            <h2 className="font-display font-700 text-xl text-white uppercase mb-2">Sin torneos</h2>
            <p className="text-zinc-500 text-sm">No hay torneos que coincidan con los filtros seleccionados.</p>
          </div>
        )}
      </div>
      <Footer />
    </div>
  )
}
