import Link from 'next/link'
import {
  Trophy, Zap, BarChart2, Users, Calendar,
  ArrowRight, ChevronRight, Star, MapPin, Clock
} from 'lucide-react'
import { Navbar } from '@/components/shared/Navbar'
import { Footer } from '@/components/shared/Footer'

// ── Mock data para demostrar la UI ──────────────────────────────────────────
const NEXT_TOURNAMENTS = [
  { id: '1', name: 'Vigo Open 3x3', city: 'Vigo', date: '14 Jun 2026', categories: ['Masculino', 'Femenino'], status: 'open', teams: 10, maxTeams: 16 },
  { id: '2', name: 'Copa Coruña', city: 'A Coruña', date: '28 Jun 2026', categories: ['Masculino', 'Mixto'], status: 'open', teams: 6, maxTeams: 16 },
  { id: '3', name: 'Santiago Classic', city: 'Santiago de Compostela', date: '12 Jul 2026', categories: ['Masculino'], status: 'draft', teams: 0, maxTeams: 8 },
]

const TOP_TEAMS = [
  { rank: 1, name: 'Vigo Ballers', city: 'Vigo', pts: 1240, wins: 18, logo: 'VB' },
  { rank: 2, name: 'Coruña Squad', city: 'A Coruña', pts: 1105, wins: 15, logo: 'CS' },
  { rank: 3, name: 'Pontevedra Kings', city: 'Pontevedra', pts: 980, wins: 13, logo: 'PK' },
  { rank: 4, name: 'Lugo Wolves', city: 'Lugo', pts: 870, wins: 12, logo: 'LW' },
  { rank: 5, name: 'Ourense Fire', city: 'Ourense', pts: 760, wins: 10, logo: 'OF' },
]

const LIVE_MATCHES = [
  { id: '1', teamA: 'Vigo Ballers', teamB: 'Coruña Squad', scoreA: 14, scoreB: 11, tournament: 'Vigo Open', time: "8'32\"" },
]

const STATS = [
  { label: 'Equipos', value: '48', icon: Users },
  { label: 'Torneos', value: '12', icon: Trophy },
  { label: 'Partidos', value: '340+', icon: Zap },
  { label: 'Jugadores', value: '200+', icon: Star },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-brand-black">
      <Navbar />

      {/* ── HERO ──────────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        {/* Background effects */}
        <div className="absolute inset-0 court-texture opacity-40" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px]
                        bg-gradient-radial from-brand-orange/15 via-transparent to-transparent
                        rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px]
                        bg-gradient-radial from-brand-blue/10 via-transparent to-transparent
                        rounded-full blur-3xl pointer-events-none" />

        {/* Basketball texture arcs */}
        <svg className="absolute inset-0 w-full h-full opacity-5 pointer-events-none" viewBox="0 0 1440 800">
          <circle cx="720" cy="400" r="300" fill="none" stroke="#FF6B1A" strokeWidth="2"/>
          <circle cx="720" cy="400" r="500" fill="none" stroke="#FF6B1A" strokeWidth="1"/>
          <line x1="720" y1="100" x2="720" y2="700" stroke="#FF6B1A" strokeWidth="1.5"/>
          <path d="M420,400 Q570,300 720,400 Q870,500 1020,400" fill="none" stroke="#FF6B1A" strokeWidth="1.5"/>
        </svg>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full
                          border border-brand-orange/30 bg-brand-orange/10 mb-8 animate-in">
            <span className="w-2 h-2 rounded-full bg-brand-orange animate-pulse-slow" />
            <span className="text-brand-orange font-body font-500 text-sm uppercase tracking-widest">
              Temporada 2026
            </span>
          </div>

          {/* Headline */}
          <h1 className="heading-display text-[clamp(52px,10vw,120px)] leading-[0.9]
                         text-white mb-6 animate-up" style={{animationDelay:'0.1s'}}>
            CIRCUITO
            <br />
            <span className="text-gradient-orange">GALEGO</span>
            <br />
            DE
            <span className="text-brand-blue"> 3×3</span>
          </h1>

          <p className="text-zinc-400 text-lg md:text-xl max-w-xl mx-auto mb-10 font-body animate-up"
             style={{animationDelay:'0.2s'}}>
            Torneos, rankings e resultados en directo para o mellor baloncesto de rúa de Galicia.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-up"
               style={{animationDelay:'0.3s'}}>
            <Link href="/torneos" className="btn-primary text-base py-4 px-8 flex items-center gap-2 justify-center">
              Ver torneos <ArrowRight size={18} />
            </Link>
            <Link href="/inscripcion" className="btn-secondary text-base py-4 px-8 flex items-center gap-2 justify-center">
              Inscribir equipo
            </Link>
          </div>

          {/* Stats strip */}
          <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto animate-up"
               style={{animationDelay:'0.4s'}}>
            {STATS.map(({ label, value, icon: Icon }) => (
              <div key={label} className="glass rounded-xl p-4 text-center">
                <Icon size={20} className="text-brand-orange mx-auto mb-2" />
                <div className="font-display font-800 text-2xl text-white">{value}</div>
                <div className="text-xs text-zinc-500 uppercase tracking-wider">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce-slow">
          <div className="w-px h-8 bg-gradient-to-b from-transparent to-zinc-600" />
          <span className="text-xs text-zinc-600 uppercase tracking-widest">Scroll</span>
        </div>
      </section>

      {/* ── LIVE MATCHES ─────────────────────────────────────────────────── */}
      {LIVE_MATCHES.length > 0 && (
        <section className="py-8 border-y border-brand-border bg-red-950/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="live-dot" />
              <span className="font-display font-700 uppercase tracking-wider text-red-400 text-sm">
                En vivo ahora
              </span>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {LIVE_MATCHES.map(m => (
                <Link key={m.id} href={`/live/${m.id}`}
                      className="card-hover p-5 flex items-center gap-6">
                  {/* Team A */}
                  <div className="flex-1 text-right">
                    <div className="font-display font-700 text-white text-lg">{m.teamA}</div>
                    <div className="text-xs text-zinc-500">{m.tournament}</div>
                  </div>
                  {/* Score */}
                  <div className="flex items-center gap-3 px-4">
                    <span className="score-number text-4xl text-brand-orange">{m.scoreA}</span>
                    <div className="flex flex-col items-center">
                      <span className="text-zinc-600 text-lg font-display font-700">–</span>
                      <span className="text-xs text-red-400 font-mono">{m.time}</span>
                    </div>
                    <span className="score-number text-4xl text-zinc-300">{m.scoreB}</span>
                  </div>
                  {/* Team B */}
                  <div className="flex-1">
                    <div className="font-display font-700 text-white text-lg">{m.teamB}</div>
                    <div className="text-xs text-zinc-500">Pista 1</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── PRÓXIMOS TORNEOS ─────────────────────────────────────────────── */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-brand-orange font-body font-500 text-sm uppercase tracking-widest mb-2">Calendario</p>
              <h2 className="heading-section text-3xl text-white">Próximos torneos</h2>
            </div>
            <Link href="/torneos" className="hidden sm:flex items-center gap-1 text-sm text-zinc-500
                                             hover:text-white transition-colors">
              Ver todos <ChevronRight size={16} />
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {NEXT_TOURNAMENTS.map((t, i) => (
              <Link key={t.id} href={`/torneos/${t.id}`}
                    className="card-hover group p-6 flex flex-col gap-4"
                    style={{animationDelay:`${i*0.1}s`}}>
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-display font-700 text-white text-xl leading-tight group-hover:text-brand-orange transition-colors">
                      {t.name}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-1 text-zinc-500 text-sm">
                      <MapPin size={13} />
                      {t.city}
                    </div>
                  </div>
                  <span className={`badge text-xs ${t.status === 'open' ? 'text-emerald-400 bg-emerald-900/40' : 'text-zinc-400 bg-zinc-800'}`}>
                    {t.status === 'open' ? 'Abierto' : 'Próximo'}
                  </span>
                </div>

                {/* Date */}
                <div className="flex items-center gap-2 text-sm text-zinc-400">
                  <Calendar size={14} className="text-brand-orange" />
                  {t.date}
                </div>

                {/* Categories */}
                <div className="flex flex-wrap gap-1.5">
                  {t.categories.map(c => (
                    <span key={c} className="text-xs px-2 py-0.5 rounded bg-brand-blue/10 text-brand-blue border border-brand-blue/20">
                      {c}
                    </span>
                  ))}
                </div>

                {/* Teams progress */}
                <div className="mt-auto">
                  <div className="flex justify-between text-xs text-zinc-500 mb-1.5">
                    <span>Equipos inscritos</span>
                    <span className="text-white">{t.teams}/{t.maxTeams}</span>
                  </div>
                  <div className="h-1.5 bg-brand-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-orange to-brand-orangeL transition-all"
                      style={{ width: `${(t.teams / t.maxTeams) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1 text-xs text-brand-orange font-500">
                  Ver detalles <ArrowRight size={12} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── RANKING ──────────────────────────────────────────────────────── */}
      <section className="py-20 bg-brand-darker border-y border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-brand-orange font-body font-500 text-sm uppercase tracking-widest mb-2">Clasificación</p>
              <h2 className="heading-section text-3xl text-white">Ranking del circuito</h2>
            </div>
            <Link href="/ranking" className="hidden sm:flex items-center gap-1 text-sm text-zinc-500 hover:text-white transition-colors">
              Ranking completo <ChevronRight size={16} />
            </Link>
          </div>

          <div className="card overflow-hidden">
            {TOP_TEAMS.map((team, i) => (
              <Link key={team.rank} href={`/equipos/${team.name.toLowerCase().replace(/\s+/g,'-')}`}
                    className={`flex items-center gap-4 px-6 py-4 hover:bg-white/5 transition-colors
                                ${i < TOP_TEAMS.length - 1 ? 'border-b border-brand-border' : ''}`}>
                {/* Rank */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-display font-800 text-sm
                  ${team.rank === 1 ? 'bg-amber-400/20 text-amber-400 border border-amber-400/30' :
                    team.rank === 2 ? 'bg-zinc-400/20 text-zinc-300 border border-zinc-400/30' :
                    team.rank === 3 ? 'bg-orange-700/20 text-orange-600 border border-orange-700/30' :
                    'bg-brand-card text-zinc-500 border border-brand-border'}`}>
                  {team.rank}
                </div>

                {/* Logo */}
                <div className="w-10 h-10 rounded-xl bg-brand-orange/10 border border-brand-orange/20
                                flex items-center justify-center font-display font-700 text-brand-orange text-xs">
                  {team.logo}
                </div>

                {/* Name */}
                <div className="flex-1">
                  <div className="font-display font-700 text-white">{team.name}</div>
                  <div className="text-xs text-zinc-500 flex items-center gap-1">
                    <MapPin size={10} /> {team.city}
                  </div>
                </div>

                {/* Stats */}
                <div className="hidden sm:flex items-center gap-6 text-sm">
                  <div className="text-center">
                    <div className="font-display font-700 text-white">{team.wins}</div>
                    <div className="text-xs text-zinc-600 uppercase tracking-wider">Victorias</div>
                  </div>
                  <div className="text-center">
                    <div className="font-display font-800 text-brand-orange text-lg">{team.pts}</div>
                    <div className="text-xs text-zinc-600 uppercase tracking-wider">Puntos</div>
                  </div>
                </div>
                <ChevronRight size={16} className="text-zinc-600 ml-2" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── CALL TO ACTION ───────────────────────────────────────────────── */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-mesh pointer-events-none" />
        <div className="absolute inset-0 court-texture opacity-30 pointer-events-none" />

        <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="heading-display text-[clamp(40px,7vw,80px)] text-white leading-[0.9] mb-6">
            ¿LISTO PARA
            <br />
            <span className="text-gradient-orange">COMPETIR?</span>
          </h2>
          <p className="text-zinc-400 text-lg mb-10">
            Inscribe tu equipo en el próximo torneo y forma parte del circuito gallego de 3x3.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/inscripcion" className="btn-primary text-lg py-5 px-10 flex items-center gap-2 justify-center">
              Inscribir equipo <ArrowRight size={20} />
            </Link>
            <Link href="/regulamento" className="btn-secondary text-lg py-5 px-10 flex items-center gap-2 justify-center">
              Ver reglamento
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
