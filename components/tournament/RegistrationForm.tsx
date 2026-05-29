'use client'
import { useState, useTransition } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { submitRegistration } from '@/lib/actions/registrations'
import { cn } from '@/lib/utils'
import { Plus, Trash2, CheckCircle, AlertCircle, User, Mail, Phone, Users } from 'lucide-react'

const schema = z.object({
  teamName:     z.string().min(2, 'Mínimo 2 caracteres'),
  category:     z.string().min(1, 'Selecciona categoría'),
  captainName:  z.string().min(2, 'Nombre del capitán requerido'),
  captainEmail: z.string().email('Email inválido'),
  captainPhone: z.string().min(9, 'Teléfono inválido'),
  players: z.array(z.object({
    fullName: z.string().min(2, 'Nombre requerido'),
    number:   z.coerce.number().min(0).max(99),
  })).min(2, 'Mínimo 2 jugadores').max(4),
  notes: z.string().optional(),
})

type FormData = z.infer<typeof schema>

interface Props {
  tournamentId: string
  categories:   string[]
  tournamentName: string
}

export function RegistrationForm({ tournamentId, categories, tournamentName }: Props) {
  const [success, setSuccess]   = useState(false)
  const [error, setError]       = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const { register, control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      players: [
        { fullName: '', number: 4 },
        { fullName: '', number: 5 },
        { fullName: '', number: 6 },
      ],
    },
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'players' })

  const onSubmit = (data: FormData) => {
    setError(null)
    startTransition(async () => {
      const result = await submitRegistration({ ...data, tournamentId })
      if (result?.error) {
        setError(typeof result.error === 'string' ? result.error : 'Error al enviar. Revisa los campos.')
      } else {
        setSuccess(true)
      }
    })
  }

  if (success) {
    return (
      <div className="card p-10 text-center animate-up">
        <div className="w-16 h-16 rounded-full bg-emerald-900/40 border border-emerald-500/30
                        flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={32} className="text-emerald-400" />
        </div>
        <h2 className="font-display font-800 text-2xl text-white uppercase mb-3">
          ¡Inscripción enviada!
        </h2>
        <p className="text-zinc-400 mb-6 max-w-sm mx-auto">
          Hemos recibido tu solicitud para <span className="text-white">{tournamentName}</span>.
          Recibirás un email de confirmación cuando sea aprobada.
        </p>
        <p className="text-xs text-zinc-600">
          Revisa tu bandeja de entrada y la carpeta de spam.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {error && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-red-950/40 border border-red-500/30">
          <AlertCircle size={18} className="text-red-400 shrink-0 mt-0.5" />
          <p className="text-sm text-red-300">{error}</p>
        </div>
      )}

      {/* Team info */}
      <div className="card p-6 space-y-4">
        <h3 className="font-display font-700 text-white uppercase text-lg flex items-center gap-2">
          <Users size={18} className="text-brand-orange" /> Equipo
        </h3>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">Nombre del equipo *</label>
            <input {...register('teamName')}
                   className={cn(
                     'w-full bg-brand-darker border rounded-xl px-4 py-3 text-white placeholder-zinc-600 outline-none transition-colors',
                     errors.teamName ? 'border-red-500/50 focus:border-red-500' : 'border-brand-border focus:border-brand-orange/50',
                   )}
                   placeholder="Ej: Vigo Ballers" />
            {errors.teamName && <p className="text-xs text-red-400 mt-1">{errors.teamName.message}</p>}
          </div>

          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">Categoría *</label>
            <select {...register('category')}
                    className={cn(
                      'w-full bg-brand-darker border rounded-xl px-4 py-3 text-white outline-none transition-colors',
                      errors.category ? 'border-red-500/50' : 'border-brand-border focus:border-brand-orange/50',
                    )}>
              <option value="">Selecciona...</option>
              {categories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            {errors.category && <p className="text-xs text-red-400 mt-1">{errors.category.message}</p>}
          </div>
        </div>
      </div>

      {/* Captain */}
      <div className="card p-6 space-y-4">
        <h3 className="font-display font-700 text-white uppercase text-lg flex items-center gap-2">
          <User size={18} className="text-brand-orange" /> Capitán / Contacto
        </h3>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">Nombre completo *</label>
            <input {...register('captainName')}
                   className={cn(
                     'w-full bg-brand-darker border rounded-xl px-4 py-3 text-white placeholder-zinc-600 outline-none transition-colors',
                     errors.captainName ? 'border-red-500/50' : 'border-brand-border focus:border-brand-orange/50',
                   )}
                   placeholder="Nombre y apellidos" />
            {errors.captainName && <p className="text-xs text-red-400 mt-1">{errors.captainName.message}</p>}
          </div>

          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">Email *</label>
            <input {...register('captainEmail')} type="email"
                   className={cn(
                     'w-full bg-brand-darker border rounded-xl px-4 py-3 text-white placeholder-zinc-600 outline-none transition-colors',
                     errors.captainEmail ? 'border-red-500/50' : 'border-brand-border focus:border-brand-orange/50',
                   )}
                   placeholder="tu@email.com" />
            {errors.captainEmail && <p className="text-xs text-red-400 mt-1">{errors.captainEmail.message}</p>}
          </div>

          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">Teléfono *</label>
            <input {...register('captainPhone')} type="tel"
                   className={cn(
                     'w-full bg-brand-darker border rounded-xl px-4 py-3 text-white placeholder-zinc-600 outline-none transition-colors',
                     errors.captainPhone ? 'border-red-500/50' : 'border-brand-border focus:border-brand-orange/50',
                   )}
                   placeholder="600 000 000" />
            {errors.captainPhone && <p className="text-xs text-red-400 mt-1">{errors.captainPhone.message}</p>}
          </div>
        </div>
      </div>

      {/* Players */}
      <div className="card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-700 text-white uppercase text-lg flex items-center gap-2">
            <Users size={18} className="text-brand-orange" /> Jugadores ({fields.length}/4)
          </h3>
          {fields.length < 4 && (
            <button type="button" onClick={() => append({ fullName: '', number: 0 })}
                    className="flex items-center gap-1.5 text-sm text-brand-orange hover:text-brand-orangeL
                               transition-colors font-500">
              <Plus size={16} /> Añadir jugador
            </button>
          )}
        </div>

        {errors.players?.root && (
          <p className="text-xs text-red-400">{errors.players.root.message}</p>
        )}

        <div className="space-y-3">
          {fields.map((field, index) => (
            <div key={field.id} className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-full bg-brand-card border border-brand-border
                              flex items-center justify-center text-zinc-500 font-display font-700 text-xs mt-3 shrink-0">
                {index + 1}
              </div>
              <div className="flex-1 grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <input {...register(`players.${index}.fullName`)}
                         className={cn(
                           'w-full bg-brand-darker border rounded-xl px-3 py-2.5 text-sm text-white placeholder-zinc-600 outline-none transition-colors',
                           errors.players?.[index]?.fullName ? 'border-red-500/50' : 'border-brand-border focus:border-brand-orange/50',
                         )}
                         placeholder={`Nombre jugador ${index + 1}`} />
                  {errors.players?.[index]?.fullName && (
                    <p className="text-xs text-red-400 mt-1">{errors.players[index]?.fullName?.message}</p>
                  )}
                </div>
                <input {...register(`players.${index}.number`)} type="number" min="0" max="99"
                       className="w-full bg-brand-darker border border-brand-border rounded-xl px-3 py-2.5 text-sm text-white outline-none focus:border-brand-orange/50 transition-colors"
                       placeholder="Nº" />
              </div>
              {fields.length > 2 && (
                <button type="button" onClick={() => remove(index)}
                        className="mt-2.5 p-1.5 rounded-lg hover:bg-red-950/40 text-zinc-600 hover:text-red-400 transition-all">
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Notes */}
      <div className="card p-6">
        <label className="block text-sm text-zinc-400 mb-1.5">Notas adicionales (opcional)</label>
        <textarea {...register('notes')} rows={3}
                  className="w-full bg-brand-darker border border-brand-border rounded-xl px-4 py-3
                             text-sm text-white placeholder-zinc-600 outline-none
                             focus:border-brand-orange/50 transition-colors resize-none"
                  placeholder="Información adicional para los organizadores..." />
      </div>

      <button type="submit" disabled={isPending}
              className="btn-primary w-full py-4 text-base flex items-center justify-center gap-2">
        {isPending ? (
          <>
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Enviando inscripción...
          </>
        ) : (
          'Enviar inscripción'
        )}
      </button>

      <p className="text-xs text-zinc-600 text-center">
        Tu inscripción será revisada por los organizadores. Recibirás un email de confirmación.
      </p>
    </form>
  )
}
