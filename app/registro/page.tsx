'use client'
import { useState, useTransition } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import { Eye, EyeOff, CheckCircle, AlertCircle } from 'lucide-react'

export default function RegistroPage() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw]     = useState(false)
  const [error, setError]       = useState<string | null>(null)
  const [success, setSuccess]   = useState(false)
  const [isPending, start]      = useTransition()

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < 8) { setError('La contraseña debe tener al menos 8 caracteres'); return }
    setError(null)
    start(async () => {
      const supabase = createClient()
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: undefined,
        },
      })
      if (error) { setError(error.message); return }
      setSuccess(true)
    })
  }

  if (success) {
    return (
      <div className="min-h-screen bg-brand-black flex items-center justify-center px-4">
        <div className="card p-10 max-w-sm w-full text-center animate-up">
          <div className="w-14 h-14 rounded-full bg-emerald-900/40 border border-emerald-500/30
                          flex items-center justify-center mx-auto mb-5">
            <CheckCircle size={28} className="text-emerald-400" />
          </div>
          <h2 className="font-bold text-2xl text-white uppercase mb-2">¡Cuenta creada!</h2>
          <p className="text-zinc-400 text-sm mb-6">
            Ya puedes iniciar sesión con tu cuenta.
          </p>
          <Link href="/login" className="btn-primary w-full py-3 block text-center text-sm">
            Ir al login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-brand-black flex items-center justify-center px-4">
      <div className="absolute inset-0 court-texture opacity-30 pointer-events-none" />

      <div className="relative w-full max-w-md animate-up">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-brand-orange flex items-center justify-center">
              <span className="font-black text-white text-sm">3x3</span>
            </div>
            <span className="font-black text-white text-2xl uppercase">Galicia</span>
          </Link>
          <p className="text-zinc-500 text-sm mt-3">Crea tu cuenta</p>
        </div>

        <div className="card p-8 space-y-4">
          {error && (
            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-red-950/40 border border-red-500/30">
              <AlertCircle size={16} className="text-red-400 shrink-0" />
              <p className="text-sm text-red-300">{error}</p>
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Nombre completo</label>
              <input
                type="text" value={fullName} onChange={e => setFullName(e.target.value)}
                required
                className="w-full bg-[#0D0D0D] border border-[#222] rounded-xl px-4 py-3
                           text-white placeholder-zinc-600 outline-none focus:border-[#FF6B1A80] transition-colors"
                placeholder="Tu nombre y apellidos"
              />
            </div>

            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Email</label>
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)}
                required
                className="w-full bg-[#0D0D0D] border border-[#222] rounded-xl px-4 py-3
                           text-white placeholder-zinc-600 outline-none focus:border-[#FF6B1A80] transition-colors"
                placeholder="tu@email.com"
              />
            </div>

            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Contraseña</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password} onChange={e => setPassword(e.target.value)}
                  required minLength={8}
                  className="w-full bg-[#0D0D0D] border border-[#222] rounded-xl px-4 py-3 pr-12
                             text-white placeholder-zinc-600 outline-none focus:border-[#FF6B1A80] transition-colors"
                  placeholder="Mínimo 8 caracteres"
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
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creando cuenta...</>
              ) : 'Crear cuenta'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-zinc-600 mt-6">
          ¿Ya tienes cuenta?{' '}
          <Link href="/login" className="text-brand-orange hover:text-brand-orangeL transition-colors">
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  )
}
