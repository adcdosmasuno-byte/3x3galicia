import Link from 'next/link'
import { Navbar } from '@/components/shared/Navbar'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-brand-black">
      <Navbar />
      <div className="flex flex-col items-center justify-center min-h-screen text-center px-4">
        <div className="relative mb-8">
          <div className="font-display font-900 text-[12rem] text-brand-border leading-none select-none">
            404
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="font-display font-900 text-6xl text-brand-orange">
              OUT
            </div>
          </div>
        </div>

        <h1 className="font-display font-800 text-3xl text-white uppercase mb-3">
          Página no encontrada
        </h1>
        <p className="text-zinc-500 mb-8 max-w-sm">
          Esta jugada no existe. Vuelve a la cancha.
        </p>

        <div className="flex gap-3">
          <Link href="/" className="btn-primary py-3 px-6">
            Ir al inicio
          </Link>
          <Link href="/torneos" className="btn-secondary py-3 px-6">
            Ver torneos
          </Link>
        </div>
      </div>
    </div>
  )
}
