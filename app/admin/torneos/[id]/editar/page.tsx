import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { Navbar } from '@/components/shared/Navbar'
import { TournamentForm } from '@/components/tournament/TournamentForm'
import { TournamentStatusControl } from './TournamentStatusControl'
import { ChevronRight } from 'lucide-react'

export default async function EditarTorneoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: t } = await supabase
    .from('tournaments').select('*').eq('id', id).single()
  if (!t) notFound()

  return (
    <div className="min-h-screen bg-brand-black">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        <div className="flex items-center gap-2 text-xs text-zinc-600 mb-8">
          <Link href="/admin/torneos" className="hover:text-zinc-400 transition-colors">Torneos</Link>
          <ChevronRight size={12} />
          <Link href={`/admin/torneos/${t.id}`} className="hover:text-zinc-400 transition-colors">{t.name}</Link>
          <ChevronRight size={12} />
          <span className="text-zinc-400">Editar</span>
        </div>

        <div className="mb-8">
          <h1 className="font-display font-800 text-3xl text-white uppercase">Editar torneo</h1>
        </div>

        {/* Status control */}
        <div className="card p-5 mb-8">
          <h3 className="font-display font-700 text-white uppercase text-sm mb-4">Estado del torneo</h3>
          <TournamentStatusControl id={t.id} currentStatus={t.status} />
        </div>

        <TournamentForm
          tournamentId={t.id}
          defaultValues={{
            name:        t.name,
            description: t.description ?? '',
            location:    t.location ?? '',
            city:        t.city ?? '',
            dateStart:   t.date_start,
            dateEnd:     t.date_end ?? '',
            maxTeams:    t.max_teams,
            categories:  t.categories ?? [],
          }}
        />
      </div>
    </div>
  )
}
