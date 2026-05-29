import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { Navbar } from '@/components/shared/Navbar'
import { RegistrationForm } from '@/components/tournament/RegistrationForm'
import { formatDate } from '@/lib/utils'
import { MapPin, Calendar, Users, AlertCircle } from 'lucide-react'

export default async function InscripcionPage({
  searchParams,
}: { searchParams: { torneo?: string } }) {
  const supabase = await createClient()

  if (!searchParams.torneo) notFound()

  const { data: t } = await supabase
    .from('tournaments')
    .select('*, registrations(count)')
    .eq('id', searchParams.torneo)
    .eq('status', 'open')
    .single()

  const regCount = t?.registrations?.[0]?.count ?? 0
  const isFull   = t ? regCount >= t.max_teams : false

  return (
    <div className="min-h-screen bg-brand-black">
      <Navbar />

      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        {/* Tournament info header */}
        {t ? (
          <div className="card p-6 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1">
                <p className="text-brand-orange text-sm uppercase tracking-widest font-500 mb-1">Inscripción</p>
                <h1 className="font-display font-800 text-2xl text-white uppercase">{t.name}</h1>
                <div className="flex flex-wrap gap-4 mt-2 text-sm text-zinc-500">
                  <span className="flex items-center gap-1.5"><MapPin size={13} />{t.city}</span>
                  <span className="flex items-center gap-1.5"><Calendar size={13} />{formatDate(t.date_start)}</span>
                  <span className="flex items-center gap-1.5">
                    <Users size={13} />
                    <span className={isFull ? 'text-red-400' : 'text-white'}>
                      {regCount}/{t.max_teams} equipos
                    </span>
                  </span>
                </div>
              </div>
              {/* Categories */}
              <div className="flex flex-wrap gap-1.5">
                {t.categories?.map((c: string) => (
                  <span key={c}
                        className="text-xs px-2.5 py-1 rounded-full bg-brand-blue/10 text-brand-blue border border-brand-blue/20">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="card p-8 text-center mb-8">
            <AlertCircle size={32} className="text-red-400 mx-auto mb-3" />
            <h1 className="font-display font-700 text-xl text-white uppercase mb-2">Torneo no disponible</h1>
            <p className="text-zinc-500 text-sm">Las inscripciones para este torneo están cerradas o el torneo no existe.</p>
          </div>
        )}

        {t && isFull && (
          <div className="card p-6 text-center mb-8 border-red-500/20 bg-red-950/10">
            <AlertCircle size={28} className="text-red-400 mx-auto mb-3" />
            <h2 className="font-display font-700 text-lg text-white uppercase mb-1">Torneo completo</h2>
            <p className="text-zinc-500 text-sm">No quedan plazas disponibles para este torneo.</p>
          </div>
        )}

        {t && !isFull && (
          <RegistrationForm
            tournamentId={t.id}
            categories={t.categories ?? []}
            tournamentName={t.name}
          />
        )}
      </div>
    </div>
  )
}
