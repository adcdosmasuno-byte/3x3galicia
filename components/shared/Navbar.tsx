'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { cn, getInitials } from '@/lib/utils'
import {
  Trophy, Calendar, BarChart2, Users, Menu, X,
  Zap, LogIn, LogOut, Settings, Shield, ChevronDown,
} from 'lucide-react'
import type { User } from '@supabase/supabase-js'

const NAV_LINKS = [
  { href: '/torneos',    label: 'Torneos',    icon: Trophy },
  { href: '/ranking',    label: 'Ranking',    icon: BarChart2 },
  { href: '/equipos',    label: 'Equipos',    icon: Users },
  { href: '/calendario', label: 'Calendario', icon: Calendar },
  { href: '/live',       label: 'Live',       icon: Zap, highlight: true },
]

export function Navbar() {
  const [open, setOpen]         = useState(false)
  const [userMenu, setUserMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [user, setUser]         = useState<User | null>(null)
  const [role, setRole]         = useState<string>('public')
  const pathname                = usePathname()
  const router                  = useRouter()
  const supabase                = createClient()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setOpen(false); setUserMenu(false) }, [pathname])

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user)
      if (user) {
        supabase.from('profiles').select('role').eq('id', user.id).single()
          .then(({ data }) => data && setRole(data.role))
      }
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null)
      if (!session) setRole('public')
    })
    return () => subscription.unsubscribe()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setUser(null)
    router.push('/')
    router.refresh()
  }

  const displayName = user?.user_metadata?.full_name ?? user?.email ?? 'Usuario'

  return (
    <>
      <header className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        scrolled
          ? 'bg-brand-black/95 backdrop-blur-md border-b border-brand-border shadow-card'
          : 'bg-transparent',
      )}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-brand-orange flex items-center justify-center
                            group-hover:shadow-glow-orange transition-all duration-300">
              <span className="font-display font-900 text-white text-sm leading-none">3x3</span>
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-display font-800 text-white text-lg uppercase tracking-tight">Galicia</span>
              <span className="text-[10px] text-zinc-600 uppercase tracking-widest">Circuito</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(({ href, label, icon: Icon, highlight }) => (
              <Link key={href} href={href} className={cn(
                'flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-500 transition-all duration-200',
                highlight && 'text-brand-orange hover:text-brand-orangeL',
                !highlight && 'text-zinc-400 hover:text-white hover:bg-white/5',
                pathname === href && !highlight && 'text-white bg-white/10',
              )}>
                <Icon size={15} />{label}
                {highlight && <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse-slow" />}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <div className="relative">
                <button onClick={() => setUserMenu(m => !m)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-white/5
                                   border border-transparent hover:border-brand-border transition-all">
                  <div className="w-7 h-7 rounded-full bg-brand-orange/20 border border-brand-orange/30
                                  flex items-center justify-center font-display font-700 text-brand-orange text-xs">
                    {getInitials(displayName)}
                  </div>
                  <span className="text-sm text-white max-w-[100px] truncate">{displayName.split(' ')[0]}</span>
                  <ChevronDown size={14} className={cn('text-zinc-500 transition-transform', userMenu && 'rotate-180')} />
                </button>
                {userMenu && (
                  <div className="absolute right-0 top-full mt-2 w-48 card py-1 z-50 animate-in">
                    {(role === 'admin' || role === 'superadmin') && (
                      <Link href="/admin/torneos"
                            className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-zinc-300 hover:text-white hover:bg-white/5 transition-colors">
                        <Settings size={14} className="text-brand-orange" /> Panel admin
                      </Link>
                    )}
                    {role === 'superadmin' && (
                      <Link href="/superadmin/dashboard"
                            className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-zinc-300 hover:text-white hover:bg-white/5 transition-colors">
                        <Shield size={14} className="text-brand-blue" /> Superadmin
                      </Link>
                    )}
                    <div className="border-t border-brand-border my-1" />
                    <button onClick={handleLogout}
                            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-400 hover:bg-red-950/30 transition-colors">
                      <LogOut size={14} /> Cerrar sesión
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link href="/login" className="btn-ghost text-sm flex items-center gap-1.5">
                  <LogIn size={15} /> Entrar
                </Link>
                <Link href="/inscripcion" className="btn-primary text-sm py-2 px-4">Inscribirse</Link>
              </>
            )}
          </div>

          <button onClick={() => setOpen(o => !o)} className="md:hidden p-2 rounded-lg hover:bg-white/5 transition-colors">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      <div className={cn(
        'fixed inset-0 z-40 md:hidden transition-all duration-300',
        open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
      )}>
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setOpen(false)} />
        <div className={cn(
          'absolute top-16 left-0 right-0 bg-brand-dark border-b border-brand-border p-4 transition-transform duration-300',
          open ? 'translate-y-0' : '-translate-y-4',
        )}>
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map(({ href, label, icon: Icon, highlight }) => (
              <Link key={href} href={href} className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-xl text-base font-500 transition-all',
                highlight ? 'text-brand-orange bg-brand-orange/10' : 'text-zinc-300 hover:text-white hover:bg-white/5',
                pathname === href && !highlight && 'text-white bg-white/10',
              )}>
                <Icon size={18} />{label}
                {highlight && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-red-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse-slow" />EN VIVO
                  </span>
                )}
              </Link>
            ))}
            {user && (role === 'admin' || role === 'superadmin') && (
              <Link href="/admin/torneos" className="flex items-center gap-3 px-4 py-3 rounded-xl text-base font-500 text-zinc-300 hover:text-white hover:bg-white/5">
                <Settings size={18} className="text-brand-orange" /> Panel admin
              </Link>
            )}
          </nav>
          <div className="mt-4 pt-4 border-t border-brand-border flex flex-col gap-2">
            {user ? (
              <button onClick={handleLogout} className="btn-secondary text-sm text-center py-3 text-red-400 border-red-500/20">
                Cerrar sesión
              </button>
            ) : (
              <>
                <Link href="/login" className="btn-secondary text-sm text-center py-3">Iniciar sesión</Link>
                <Link href="/inscripcion" className="btn-primary text-sm text-center py-3">Inscribirse</Link>
              </>
            )}
          </div>
        </div>
      </div>
      {userMenu && <div className="fixed inset-0 z-40" onClick={() => setUserMenu(false)} />}
    </>
  )
}
