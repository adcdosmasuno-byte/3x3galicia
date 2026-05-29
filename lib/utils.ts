import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date, locale = 'es') {
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric', month: 'long', year: 'numeric'
  }).format(new Date(date))
}

export function formatDateShort(date: string | Date, locale = 'es') {
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit', month: '2-digit', year: '2-digit'
  }).format(new Date(date))
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

export function getInitials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

export function pointsToRank(points: number): string {
  if (points >= 1000) return 'Elite'
  if (points >= 600)  return 'Pro'
  if (points >= 300)  return 'Semi'
  return 'Amateur'
}

export const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  draft:      { label: 'Borrador',    color: 'text-zinc-400 bg-zinc-800' },
  open:       { label: 'Inscripciones abiertas', color: 'text-emerald-400 bg-emerald-900/40' },
  full:       { label: 'Completo',    color: 'text-amber-400 bg-amber-900/40' },
  ongoing:    { label: 'En curso',    color: 'text-orange-400 bg-orange-900/40' },
  finished:   { label: 'Finalizado',  color: 'text-blue-400 bg-blue-900/40' },
  cancelled:  { label: 'Cancelado',   color: 'text-red-400 bg-red-900/40' },
  pending:    { label: 'Pendiente',   color: 'text-yellow-400 bg-yellow-900/40' },
  approved:   { label: 'Aprobado',    color: 'text-emerald-400 bg-emerald-900/40' },
  rejected:   { label: 'Rechazado',  color: 'text-red-400 bg-red-900/40' },
  scheduled:  { label: 'Programado', color: 'text-blue-400 bg-blue-900/40' },
  live:       { label: '🔴 En vivo',  color: 'text-red-400 bg-red-900/60 animate-pulse' },
}
