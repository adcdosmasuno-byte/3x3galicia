import Link from 'next/link'
import { Trophy, Instagram, Twitter, Youtube } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t border-brand-border bg-brand-darker mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-brand-orange flex items-center justify-center">
                <span className="font-display font-900 text-white text-sm">3x3</span>
              </div>
              <span className="font-display font-800 text-white text-lg uppercase">Galicia</span>
            </div>
            <p className="text-sm text-zinc-500 leading-relaxed mb-4">
              O circuito oficial de baloncesto 3x3 de Galicia. Torneos, rankings e resultados en directo.
            </p>
            <div className="flex gap-3">
              {[Instagram, Twitter, Youtube].map((Icon, i) => (
                <a key={i} href="#" className="w-8 h-8 rounded-lg bg-brand-card border border-brand-border
                                               flex items-center justify-center text-zinc-500
                                               hover:text-brand-orange hover:border-brand-orange/30
                                               transition-all duration-200">
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {/* Circuito */}
          <div>
            <h4 className="font-display font-700 uppercase text-sm tracking-wider text-white mb-4">Circuito</h4>
            <ul className="space-y-2">
              {['Torneos', 'Ranking', 'Equipos', 'Jugadores', 'Calendario'].map(l => (
                <li key={l}>
                  <Link href={`/${l.toLowerCase()}`}
                        className="text-sm text-zinc-500 hover:text-white transition-colors">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 className="font-display font-700 uppercase text-sm tracking-wider text-white mb-4">Info</h4>
            <ul className="space-y-2">
              {['Regulamento', 'Sistema de puntos', 'Contacto', 'Sponsors', 'Prensa'].map(l => (
                <li key={l}>
                  <Link href="#" className="text-sm text-zinc-500 hover:text-white transition-colors">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* CTA */}
          <div>
            <h4 className="font-display font-700 uppercase text-sm tracking-wider text-white mb-4">Únete</h4>
            <p className="text-sm text-zinc-500 mb-4">¿Tienes un equipo? Inscríbete en el próximo torneo.</p>
            <Link href="/inscripcion" className="btn-primary text-sm py-2.5 px-5 block text-center">
              Inscribirse
            </Link>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-brand-border flex flex-col sm:flex-row
                        items-center justify-between gap-4 text-xs text-zinc-600">
          <span>© 2026 3x3 Galicia. Todos os dereitos reservados.</span>
          <div className="flex gap-4">
            <Link href="#" className="hover:text-zinc-400 transition-colors">Privacidade</Link>
            <Link href="#" className="hover:text-zinc-400 transition-colors">Termos</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
