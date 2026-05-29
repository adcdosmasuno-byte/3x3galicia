'use server'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

const RegistrationSchema = z.object({
  tournamentId: z.string().uuid(),
  teamName:     z.string().min(2, 'Nombre del equipo requerido'),
  category:     z.string().min(1, 'Selecciona una categoría'),
  captainName:  z.string().min(2, 'Nombre del capitán requerido'),
  captainEmail: z.string().email('Email inválido'),
  captainPhone: z.string().min(9, 'Teléfono inválido'),
  players:      z.array(z.object({
    fullName: z.string().min(2),
    number:   z.coerce.number().min(0).max(99),
  })).min(2, 'Mínimo 2 jugadores').max(4, 'Máximo 4 jugadores'),
  notes: z.string().optional(),
})

export type RegistrationInput = z.infer<typeof RegistrationSchema>

export async function submitRegistration(input: RegistrationInput) {
  const parsed = RegistrationSchema.safeParse(input)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = await createClient()
  const { data: tournament } = await supabase
    .from('tournaments')
    .select('id, name, date_start, city, status, max_teams')
    .eq('id', parsed.data.tournamentId)
    .single()

  if (!tournament) return { error: 'Torneo no encontrado' }
  if (tournament.status !== 'open') return { error: 'Las inscripciones están cerradas' }

  // Check capacity
  const { count } = await supabase
    .from('registrations')
    .select('*', { count: 'exact', head: true })
    .eq('tournament_id', parsed.data.tournamentId)
    .eq('status', 'approved')

  if ((count ?? 0) >= tournament.max_teams) return { error: 'El torneo está completo' }

  // Upsert team
  const slug = parsed.data.teamName.toLowerCase().replace(/\s+/g, '-') + '-' + Date.now().toString(36)
  const { data: team, error: teamErr } = await supabase
    .from('teams')
    .upsert({ name: parsed.data.teamName, slug, category: parsed.data.category }, { onConflict: 'slug' })
    .select().single()

  if (teamErr) return { error: teamErr.message }

  // Insert registration
  const { data: reg, error: regErr } = await supabase.from('registrations').insert({
    tournament_id: parsed.data.tournamentId,
    team_id:       team.id,
    category:      parsed.data.category,
    status:        'pending',
    notes:         parsed.data.notes,
  }).select().single()

  if (regErr) return { error: regErr.message }

  // Insert players
  const playerRows = parsed.data.players.map(p => ({
    team_id:   team.id,
    full_name: p.fullName,
    number:    p.number,
  }))
  await supabase.from('players').insert(playerRows)

  // Send confirmation email
  try {
    await resend.emails.send({
      from: 'circuito@3x3galicia.com',
      to:   parsed.data.captainEmail,
      subject: `Inscripción recibida — ${tournament.name}`,
      html: emailConfirmation({
        captainName:    parsed.data.captainName,
        teamName:       parsed.data.teamName,
        tournamentName: tournament.name,
        tournamentDate: tournament.date_start,
        tournamentCity: tournament.city,
        registrationId: reg.id,
      }),
    })
  } catch (e) {
    console.error('Email error:', e)
  }

  revalidatePath(`/admin/torneos/${parsed.data.tournamentId}`)
  return { success: true, registrationId: reg.id }
}

export async function approveRegistration(registrationId: string) {
  const supabase = await createClient()
  const { data: reg } = await supabase
    .from('registrations')
    .select('*, teams(name), tournaments(name, date_start, city)')
    .eq('id', registrationId)
    .single()

  if (!reg) return { error: 'Inscripción no encontrada' }

  await supabase.from('registrations').update({ status: 'approved' }).eq('id', registrationId)
  revalidatePath('/admin')
  return { success: true }
}

export async function rejectRegistration(registrationId: string, reason?: string) {
  const supabase = await createClient()
  await supabase.from('registrations')
    .update({ status: 'rejected', notes: reason })
    .eq('id', registrationId)
  revalidatePath('/admin')
  return { success: true }
}

export async function getRegistrations(tournamentId: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from('registrations')
    .select('*, teams(id, name, logo_url, city), players(id, full_name, number)')
    .eq('tournament_id', tournamentId)
    .order('created_at', { ascending: false })
  return data ?? []
}

// ── Email template ──────────────────────────────────────────────────────────
function emailConfirmation(d: {
  captainName: string; teamName: string; tournamentName: string
  tournamentDate: string; tournamentCity: string; registrationId: string
}) {
  return `
  <!DOCTYPE html>
  <html>
  <body style="background:#0A0A0A;color:#F0F0F0;font-family:'Helvetica Neue',sans-serif;margin:0;padding:0;">
    <div style="max-width:560px;margin:0 auto;padding:40px 20px;">
      <div style="background:#FF6B1A;padding:4px 12px;border-radius:6px;display:inline-block;margin-bottom:24px;">
        <span style="font-weight:900;font-size:13px;color:#fff;letter-spacing:2px;text-transform:uppercase;">3×3 Galicia</span>
      </div>
      <h1 style="font-size:28px;font-weight:900;text-transform:uppercase;margin:0 0 8px;letter-spacing:-0.5px;">
        Inscripción recibida
      </h1>
      <p style="color:#888;margin:0 0 32px;">Tu solicitud está siendo revisada por los organizadores.</p>

      <div style="background:#161616;border:1px solid #222;border-radius:12px;padding:24px;margin-bottom:24px;">
        <table style="width:100%;border-collapse:collapse;">
          <tr><td style="color:#666;font-size:13px;padding:8px 0;border-bottom:1px solid #222;">Equipo</td>
              <td style="color:#fff;font-weight:700;text-align:right;padding:8px 0;border-bottom:1px solid #222;">${d.teamName}</td></tr>
          <tr><td style="color:#666;font-size:13px;padding:8px 0;border-bottom:1px solid #222;">Torneo</td>
              <td style="color:#fff;font-weight:700;text-align:right;padding:8px 0;border-bottom:1px solid #222;">${d.tournamentName}</td></tr>
          <tr><td style="color:#666;font-size:13px;padding:8px 0;border-bottom:1px solid #222;">Fecha</td>
              <td style="color:#fff;text-align:right;padding:8px 0;border-bottom:1px solid #222;">${d.tournamentDate}</td></tr>
          <tr><td style="color:#666;font-size:13px;padding:8px 0;">Ciudad</td>
              <td style="color:#fff;text-align:right;padding:8px 0;">${d.tournamentCity}</td></tr>
        </table>
      </div>

      <p style="color:#666;font-size:13px;">
        Ref: <code style="color:#FF6B1A;">${d.registrationId.slice(0,8).toUpperCase()}</code>
        — Recibirás un email de confirmación cuando tu inscripción sea aprobada.
      </p>
    </div>
  </body>
  </html>`
}
