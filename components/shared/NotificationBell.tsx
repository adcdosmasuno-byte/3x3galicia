'use client'
import { useState, useEffect, useTransition } from 'react'
import { createClient } from '@/lib/supabase/client'
import { markAsRead, markAllAsRead } from '@/lib/actions/notifications'
import { Bell, Check, CheckCheck } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Notification {
  id:         string
  type:       string
  title:      string
  body:       string
  read:       boolean
  created_at: string
}

const TYPE_ICONS: Record<string, string> = {
  registration_approved: '✅',
  registration_rejected: '❌',
  match_starting:        '🏀',
  match_finished:        '🏆',
  mvp_winner:            '⭐',
  tournament_update:     '📢',
}

export function NotificationBell({ userId }: { userId: string }) {
  const [open, setOpen]               = useState(false)
  const [notifications, setNotifs]    = useState<Notification[]>([])
  const [isPending, start]            = useTransition()
  const supabase                      = createClient()
  const unread                        = notifications.filter(n => !n.read).length

  useEffect(() => {
    // Initial load
    supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(20)
      .then(({ data }) => data && setNotifs(data))

    // Realtime
    const channel = supabase
      .channel(`notifications:${userId}`)
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'notifications',
        filter: `user_id=eq.${userId}`,
      }, payload => {
        setNotifs(prev => [payload.new as Notification, ...prev])
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [userId])

  const handleRead = (id: string) => {
    setNotifs(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
    start(async () => { await markAsRead(id) })
  }

  const handleReadAll = () => {
    setNotifs(prev => prev.map(n => ({ ...n, read: true })))
    start(async () => { await markAllAsRead() })
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="relative w-9 h-9 rounded-xl flex items-center justify-center
                   hover:bg-white/5 border border-transparent hover:border-brand-border
                   text-zinc-400 hover:text-white transition-all"
      >
        <Bell size={18} />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-brand-orange
                           flex items-center justify-center text-[10px] font-black text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-80 card z-50 overflow-hidden animate-in">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-brand-border">
              <span className="font-display font-700 text-white uppercase text-sm">
                Notificaciones
                {unread > 0 && (
                  <span className="ml-2 badge text-xs text-brand-orange bg-brand-orange/10">
                    {unread} nuevas
                  </span>
                )}
              </span>
              {unread > 0 && (
                <button
                  onClick={handleReadAll}
                  disabled={isPending}
                  className="flex items-center gap-1 text-xs text-zinc-500 hover:text-white transition-colors"
                >
                  <CheckCheck size={12} /> Todas leídas
                </button>
              )}
            </div>

            {/* List */}
            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="py-10 text-center text-zinc-600 text-sm">
                  <Bell size={24} className="mx-auto mb-2 opacity-30" />
                  Sin notificaciones
                </div>
              ) : (
                notifications.map(n => (
                  <button
                    key={n.id}
                    onClick={() => handleRead(n.id)}
                    className={cn(
                      'w-full flex items-start gap-3 px-4 py-3 text-left transition-colors border-b border-brand-border/50 last:border-0',
                      n.read ? 'hover:bg-white/3' : 'bg-brand-orange/5 hover:bg-brand-orange/10',
                    )}
                  >
                    <span className="text-lg shrink-0 mt-0.5">{TYPE_ICONS[n.type] ?? '📬'}</span>
                    <div className="flex-1 min-w-0">
                      <div className={cn(
                        'text-sm font-500 leading-tight',
                        n.read ? 'text-zinc-400' : 'text-white',
                      )}>
                        {n.title}
                      </div>
                      <div className="text-xs text-zinc-600 mt-0.5 leading-snug">{n.body}</div>
                      <div className="text-[10px] text-zinc-700 mt-1">
                        {new Date(n.created_at).toLocaleString('es', {
                          day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
                        })}
                      </div>
                    </div>
                    {!n.read && (
                      <div className="w-2 h-2 rounded-full bg-brand-orange shrink-0 mt-1.5" />
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
