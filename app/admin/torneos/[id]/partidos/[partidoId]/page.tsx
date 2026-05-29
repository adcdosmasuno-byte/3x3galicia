import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { Navbar } from '@/components/shared/Navbar'
import { LiveScoreBoard } from '@/components/live-score/LiveScoreBoard'
import { ChevronRight } from 'lucide-react'

export const revalidate = 0

export default async function AdminPartidoPage({
  params,
}: { params: { id: string; partidoId: string } }) {
  const { id, partidoId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: match } = await supabase
    .from('matches')
    .select(`
      *,
      team_a:teams!matches_team_a_id_fkey(id, name, logo_url),
      team_b:teams!matches_team_b_id_fkey(id, name, logo_url),
      tournaments(name, city)
    `)
    .eq('id', partidoId)
    .single()

  if (!match) notFound()

  const { data: t } = await supabase
    .from('tournaments').select('name').eq('id', id).single()

  return (
    <div className="min-h-screen bg-brand-black">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-zinc-600 mb-8">
          <Link href="/admin/torneos" className="hover:text-zinc-400 transition-colors">Torneos</Link>
          <ChevronRight size={12} />
          <Link href={`/admin/torneos/${id}`} className="hover:text-zinc-400 transition-colors">{t?.name}</Link>
          <ChevronRight size={12} />
          <Link href={`/admin/torneos/${id}/partidos`} className="hover:text-zinc-400 transition-colors">Partidos</Link>
          <ChevronRight size={12} />
          <span className="text-zinc-400">{match.team_a?.name} vs {match.team_b?.name}</span>
        </div>

        <h1 className="font-display font-800 text-2xl text-white uppercase mb-8">
          {match.round ?? 'Partido'}
        </h1>

        <LiveScoreBoard match={match} isAdmin={true} />
      </div>
    </div>
  )
}
