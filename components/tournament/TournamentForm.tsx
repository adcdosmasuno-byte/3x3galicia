'use client'
import { useTransition } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createTournament, updateTournament } from '@/lib/actions/tournaments'
import { cn } from '@/lib/utils'
import { Save, AlertCircle } from 'lucide-react'
import { useState } from 'react'

const schema = z.object({
  name:        z.string().min(3, 'Mínimo 3 caracteres'),
  description: z.string().optional(),
  location:    z.string().min(3, 'Indica la ubicación exacta'),
  city:        z.string().min(2, 'Ciudad requerida'),
  dateStart:   z.string().min(1, 'Fecha de inicio requerida'),
  dateEnd:     z.string().optional(),
  maxTeams:    z.coerce.number().min(4).max(64),
  categories:  z.array(z.string()).min(1, 'Selecciona al menos una categoría'),
})

type FormData = z.infer<typeof schema>

const CATEGORIES = ['Masculino', 'Femenino', 'Mixto', 'Sub-18', 'Senior +35']

interface Props {
  tournamentId?: string
  defaultValues?: Partial<FormData>
}

export function TournamentForm({ tournamentId, defaultValues }: Props) {
  const [error, setError]       = useState<string | null>(null)
  const [isPending, start]      = useTransition()

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      maxTeams:   16,
      categories: [],
      ...defaultValues,
    },
  })

  const selectedCats = watch('categories') ?? []

  const toggleCategory = (cat: string) => {
    const next = selectedCats.includes(cat)
      ? selectedCats.filter(c => c !== cat)
      : [...selectedCats, cat]
    setValue('categories', next, { shouldValidate: true })
  }

  const onSubmit = (data: FormData) => {
    setError(null)
    const fd = new FormData()
    Object.entries(data).forEach(([k, v]) => {
      if (Array.isArray(v)) v.forEach(i => fd.append(k, i))
      else if (v !== undefined && v !== '') fd.append(k, String(v))
    })

    start(async () => {
      const result = tournamentId
        ? await updateTournament(tournamentId, fd)
        : await createTournament(fd)
      if (result?.error) {
        setError(typeof result.error === 'string' ? result.error : 'Revisa los campos e inténtalo de nuevo.')
      }
    })
  }

  const inputCls = (err?: any) => cn(
    'w-full bg-brand-darker border rounded-xl px-4 py-3 text-white placeholder-zinc-600 outline-none transition-colors text-sm',
    err ? 'border-red-500/50 focus:border-red-500' : 'border-brand-border focus:border-brand-orange/50',
  )

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
      {error && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-red-950/40 border border-red-500/30">
          <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
          <p className="text-sm text-red-300">{error}</p>
        </div>
      )}

      {/* Información básica */}
      <div className="card p-6 space-y-4">
        <h3 className="font-display font-700 text-white uppercase text-base">Información básica</h3>

        <div>
          <label className="block text-sm text-zinc-400 mb-1.5">Nombre del torneo *</label>
          <input {...register('name')} className={inputCls(errors.name)} placeholder="Ej: Vigo Open 3x3 2026" />
          {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
        </div>

        <div>
          <label className="block text-sm text-zinc-400 mb-1.5">Descripción</label>
          <textarea {...register('description')} rows={3} className={cn(inputCls(), 'resize-none')}
                    placeholder="Descripción breve del torneo..." />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">Ciudad *</label>
            <input {...register('city')} className={inputCls(errors.city)} placeholder="Ej: Vigo" />
            {errors.city && <p className="text-xs text-red-400 mt-1">{errors.city.message}</p>}
          </div>
          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">Ubicación exacta *</label>
            <input {...register('location')} className={inputCls(errors.location)}
                   placeholder="Ej: Pabellón Municipal de Coia" />
            {errors.location && <p className="text-xs text-red-400 mt-1">{errors.location.message}</p>}
          </div>
        </div>
      </div>

      {/* Fechas y capacidad */}
      <div className="card p-6 space-y-4">
        <h3 className="font-display font-700 text-white uppercase text-base">Fechas y capacidad</h3>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">Fecha de inicio *</label>
            <input type="date" {...register('dateStart')} className={inputCls(errors.dateStart)} />
            {errors.dateStart && <p className="text-xs text-red-400 mt-1">{errors.dateStart.message}</p>}
          </div>
          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">Fecha de fin</label>
            <input type="date" {...register('dateEnd')} className={inputCls()} />
          </div>
        </div>

        <div>
          <label className="block text-sm text-zinc-400 mb-1.5">Máximo de equipos *</label>
          <select {...register('maxTeams')} className={inputCls(errors.maxTeams)}>
            {[4, 8, 12, 16, 24, 32, 48, 64].map(n => (
              <option key={n} value={n}>{n} equipos</option>
            ))}
          </select>
          {errors.maxTeams && <p className="text-xs text-red-400 mt-1">{errors.maxTeams.message}</p>}
        </div>
      </div>

      {/* Categorías */}
      <div className="card p-6 space-y-4">
        <h3 className="font-display font-700 text-white uppercase text-base">Categorías *</h3>
        {errors.categories && (
          <p className="text-xs text-red-400">{errors.categories.message}</p>
        )}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => toggleCategory(cat)}
              className={cn(
                'px-4 py-2 rounded-full text-sm font-500 border transition-all',
                selectedCats.includes(cat)
                  ? 'bg-brand-orange text-white border-brand-orange shadow-glow-orange'
                  : 'bg-brand-darker border-brand-border text-zinc-400 hover:text-white hover:border-zinc-500',
              )}
            >
              {cat}
            </button>
          ))}
        </div>
        <p className="text-xs text-zinc-600">Selecciona todas las categorías que tendrá este torneo.</p>
      </div>

      <button type="submit" disabled={isPending}
              className="btn-primary flex items-center gap-2 py-3.5 px-8">
        {isPending ? (
          <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          Guardando...</>
        ) : (
          <><Save size={16} />{tournamentId ? 'Guardar cambios' : 'Crear torneo'}</>
        )}
      </button>
    </form>
  )
}
