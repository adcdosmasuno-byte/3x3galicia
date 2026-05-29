'use client'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import { Eye, EyeOff, AlertCircle, ArrowRight } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw]     = useState(false)
  const [error, setError]       = useState<string | null>(null)
  const [isPending, start]      = useTransition()
  const router                  = useRouter()
  const supabase                = createClient()

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    start(async () => {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) { setError('Email o contraseña incorrectos'); return }
      router.push('/admin/torneos')
      router.refresh()
    })
  }

  const handleGoogle = () => {
    start(async () => {
      await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${location.origin}/auth/callback` },
      })
    })
  }

  return (
    <div className="min-h-screen bg-brand-black flex items-center justify-center px-4">
      {/* Background */}
      <div className="absolute inset-0 court-texture opacity-30 pointer-events-none" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[300px]
                      bg-gradient-radial from-brand-orange/10 via-transparent to-transparent
                      rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-md animate-up">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-brand-orange flex items-center justify-center
                            group-hover:shadow-glow-orange transition-all">
              <span className="font-display font-900 text-white text-sm">3x3</span>
            </div>
            <span className="font-display font-800 text-white text-2xl uppercase">Galicia</span>
          </Link>
          <p className="text-zinc-500 text-sm mt-3">Accede a tu panel de control</p>
        </div>

        <div className="card p-8 space-y-5">
          {error && (
            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-red-950/40 border border-red-500/30">
              <AlertCircle size={16} className="text-red-400 shrink-0" />
              <p className="text-sm text-red-300">{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Email</label>
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)}
                required autoComplete="email"
                className="w-full bg-brand-darker border border-brand-border rounded-xl px-4 py-3
                           text-white placeholder-zinc-600 outline-none
                           focus:border-brand-orange/50 transition-colors"
                placeholder="tu@email.com"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm text-zinc-400">Contraseña</label>
                <Link href="/auth/reset" className="text-xs text-zinc-500 hover:text-white transition-colors">
                  ¿Olvidaste la contraseña?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password} onChange={e => setPassword(e.target.value)}
                  required autoComplete="current-password"
                  className="w-full bg-brand-darker border border-brand-border rounded-xl px-4 py-3 pr-12
                             text-white placeholder-zinc-600 outline-none
                             focus:border-brand-orange/50 transition-colors"
                  placeholder="••••••••"
                />
                <button type="button" onClick={() => setShowPw(s => !s)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-zinc-300 p-1">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={isPending}
                    className="btn-primary w-full py-3.5 flex items-center justify-center gap-2 mt-2">
              {isPending ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Entrando...</>
              ) : (
                <>Entrar <ArrowRight size={16} /></>
              )}
            </button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-brand-border" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-brand-card px-3 text-xs text-zinc-600">o continúa con</span>
            </div>
          </div>

          <button onClick={handleGoogle} disabled={isPending}
                  className="w-full flex items-center justify-center gap-3 py-3 rounded-xl
                             border border-brand-border hover:border-zinc-500 bg-brand-darker
                             text-sm text-white hover:bg-white/5 transition-all active:scale-95">
            <svg viewBox="0 0 24 24" className="w-4 h-4">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Google
          </button>
        </div>

        <p className="text-center text-sm text-zinc-600 mt-6">
          ¿No tienes cuenta?{' '}
          <Link href="/registro" className="text-brand-orange hover:text-brand-orangeL transition-colors">
            Regístrate
          </Link>
        </p>
      </div>
    </div>
  )
}
