'use client'
import { useTransition } from 'react'
import { approveRegistration, rejectRegistration } from '@/lib/actions/registrations'
import { CheckCircle, XCircle } from 'lucide-react'

interface Props {
  registrationId: string
  action: 'approve' | 'reject'
}

export function ApproveRegistrationButton({ registrationId, action }: Props) {
  const [isPending, startTransition] = useTransition()

  const handle = () => startTransition(async () => {
    if (action === 'approve') await approveRegistration(registrationId)
    else                      await rejectRegistration(registrationId)
  })

  return action === 'approve' ? (
    <button onClick={handle} disabled={isPending}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-500
                       bg-emerald-900/30 hover:bg-emerald-900/50 text-emerald-400
                       border border-emerald-500/20 hover:border-emerald-500/40
                       transition-all active:scale-95 disabled:opacity-50">
      <CheckCircle size={14} />
      {isPending ? 'Aprobando...' : 'Aprobar'}
    </button>
  ) : (
    <button onClick={handle} disabled={isPending}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-500
                       bg-red-950/30 hover:bg-red-950/50 text-red-400
                       border border-red-500/20 hover:border-red-500/40
                       transition-all active:scale-95 disabled:opacity-50">
      <XCircle size={14} />
      {isPending ? 'Rechazando...' : 'Rechazar'}
    </button>
  )
}
