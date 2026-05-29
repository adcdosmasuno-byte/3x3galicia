'use server'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export type NotificationType =
  | 'match_starting'
  | 'match_finished'
  | 'registration_approved'
  | 'registration_rejected'
  | 'mvp_winner'
  | 'tournament_update'

export async function createNotification(data: {
  userId:  string
  type:    NotificationType
  title:   string
  body:    string
}) {
  const supabase = await createClient()
  const { error } = await supabase.from('notifications').insert({
    user_id: data.userId,
    type:    data.type,
    title:   data.title,
    body:    data.body,
    read:    false,
  })
  if (error) console.error('Notification error:', error)
}

export async function notifyRegistrationApproved(teamName: string, tournamentName: string, captainId: string) {
  await createNotification({
    userId: captainId,
    type:   'registration_approved',
    title:  '✅ Inscripción aprobada',
    body:   `Tu equipo "${teamName}" ha sido aprobado para ${tournamentName}.`,
  })
}

export async function notifyRegistrationRejected(teamName: string, tournamentName: string, captainId: string, reason?: string) {
  await createNotification({
    userId: captainId,
    type:   'registration_rejected',
    title:  '❌ Inscripción rechazada',
    body:   reason
      ? `Tu equipo "${teamName}" no ha sido admitido en ${tournamentName}. Motivo: ${reason}`
      : `Tu equipo "${teamName}" no ha sido admitido en ${tournamentName}.`,
  })
}

export async function notifyMatchStarting(tournamentId: string, teamAName: string, teamBName: string) {
  const supabase = await createClient()

  // Buscar capitanes de ambos equipos via registrations
  const { data: regs } = await supabase
    .from('registrations')
    .select('teams(captain_id, name)')
    .eq('tournament_id', tournamentId)
    .eq('status', 'approved')
    .in('teams.name', [teamAName, teamBName])

  for (const reg of regs ?? []) {
    const captainId = (reg.teams as any)?.captain_id
    if (!captainId) continue
    await createNotification({
      userId: captainId,
      type:   'match_starting',
      title:  '🏀 ¡Tu partido empieza!',
      body:   `${teamAName} vs ${teamBName} — ¡A la cancha!`,
    })
  }
}

export async function getNotifications() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const { data } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(20)

  return data ?? []
}

export async function markAsRead(notificationId: string) {
  const supabase = await createClient()
  await supabase.from('notifications').update({ read: true }).eq('id', notificationId)
  revalidatePath('/')
}

export async function markAllAsRead() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return
  await supabase.from('notifications').update({ read: true }).eq('user_id', user.id)
  revalidatePath('/')
}
