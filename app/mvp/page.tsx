import { Navbar } from '@/components/shared/Navbar'
import { Footer } from '@/components/shared/Footer'
import { MVPGlobalRanking } from '@/components/mvp/MVPRanking'
import { Star } from 'lucide-react'

export const revalidate = 300

export default function MVPPage() {
  return (
    <div className="min-h-screen bg-brand-black">
      <Navbar />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        <div className="mb-10">
          <p className="text-amber-400 font-500 text-sm uppercase tracking-widest mb-2 flex items-center gap-2">
            <Star size={14} /> Temporada 2026
          </p>
          <h1 className="font-display font-800 text-4xl text-white uppercase mb-2">
            Hall of Fame
          </h1>
          <p className="text-zinc-500">Los jugadores más destacados del circuito</p>
        </div>

        <MVPGlobalRanking />
      </div>

      <Footer />
    </div>
  )
}
