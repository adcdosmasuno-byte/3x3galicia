'use server'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { slugify } from '@/lib/utils'
import { z } from 'zod'

const TournamentSchema = z.object({
  name:        z.string().min(3, 'Nombre demasiado corto'),
  description: z.string().optional(),
  location:    z.string().min(3, 'Indica la localización'),
  city:        z.string().min(2, 'Indica la ciudad'),
  dateStart:   z.string().min(1, 'Fecha obligatoria'),
  dateEnd:     z.string().optional(),
  categories:  z.array(z.string()).min(1, 'Selecciona al menos una categoría'),
  maxTeams:    z.coerce.number().min(4).max(64).default(16),
})

export async function createTournament(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const raw = {
    name:        formData.get('name'),
    description: formData.get('description'),
    location:    formData.get('location'),
    city:        formData.get('city'),
    dateStart:   formData.get('dateStart'),
    dateEnd:     formData.get('dateEnd'),
    categories:  formData.getAll('categories'),
    maxTeams:    formData.get('maxTeams'),
  }

  const parsed = TournamentSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const slug = slugify(parsed.data.name) + '-' + Date.now().toString(36)

  const { data, error } = await supabase.from('tournaments').insert({
    slug,
    name:        parsed.data.name,
    description: parsed.data.description ?? null,
    location:    parsed.data.location,
    city:        parsed.data.city,
    date_start:  parsed.data.dateStart,
    date_end:    parsed.data.dateEnd ?? null,
    categories:  parsed.data.categories,
    max_teams:   parsed.data.maxTeams,
    admin_id:    user.id,
    status:      'draft',
  }).select().single()

  if (error) return { error: error.message }

  revalidatePath('/torneos')
  revalidatePath('/admin/torneos')
  redirect(`/admin/torneos/${data.id}`)
}

export async function updateTournament(id: string, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const raw = {
    name:        formData.get('name'),
    description: formData.get('description'),
    location:    formData.get('location'),
    city:        formData.get('city'),
    dateStart:   formData.get('dateStart'),
    dateEnd:     formData.get('dateEnd'),
    categories:  formData.getAll('categories'),
    maxTeams:    formData.get('maxTeams'),
  }

  const parsed = TournamentSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const { error } = await supabase.from('tournaments').update({
    name:        parsed.data.name,
    description: parsed.data.description ?? null,
    location:    parsed.data.location,
    city:        parsed.data.city,
    date_start:  parsed.data.dateStart,
    date_end:    parsed.data.dateEnd ?? null,
    categories:  parsed.data.categories,
    max_teams:   parsed.data.maxTeams,
  }).eq('id', id)

  if (error) return { error: error.message }

  revalidatePath('/torneos')
  revalidatePath(`/admin/torneos/${id}`)
  return { success: true }
}

export async function updateTournamentStatus(id: string, status: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('tournaments').update({ status }).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/torneos')
  revalidatePath(`/admin/torneos/${id}`)
  return { success: true }
}

export async function deleteTournament(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('tournaments').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/torneos')
  revalidatePath('/admin/torneos')
  redirect('/admin/torneos')
}

export async function getTournaments(status?: string) {
  const supabase = await createClient()
  let query = supabase.from('tournaments').select('*').order('date_start', { ascending: true })
  if (status) query = query.eq('status', status)
  const { data, error } = await query
  if (error) return []
  return data
}

export async function getTournament(id: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from('tournaments')
    .select('*, registrations(count)')
    .eq('id', id)
    .single()
  return data
}
