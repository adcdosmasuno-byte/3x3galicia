import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Navbar } from '@/components/shared/Navbar'
import { TournamentForm } from '@/components/tournament/TournamentForm'
import { ChevronRight } from 'lucide-react'

export default async function NuevoTorneoPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()
  if (!profile || !['admin', 'superadmin'].includes(profile.role)) redirect('/')

  return (
    <div className="min-h-screen bg-brand-black">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-zinc-600 mb-8">
          <Link href="/admin/torneos" className="hover:text-zinc-400 transition-colors">Torneos</Link>
          <ChevronRight size={12} />
          <span className="text-zinc-400">Nuevo torneo</span>
        </div>

        <div className="mb-8">
          <h1 className="font-display font-800 text-3xl text-white uppercase">Nuevo torneo</h1>
          <p className="text-zinc-500 mt-1 text-sm">
            El torneo se creará en estado <span className="text-zinc-300">Borrador</span> — cámbialo a
            <span className="text-emerald-400"> Abierto</span> cuando quieras recibir inscripciones.
          </p>
        </div>

        <TournamentForm />
      </div>
    </div>
  )
}
