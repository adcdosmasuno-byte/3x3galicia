import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'brand-orange':  '#FF6B1A',
        'brand-orangeL': '#FF8C42',
        'brand-blue':    '#00A8FF',
        'brand-blueD':   '#0070CC',
        'brand-black':   '#0A0A0A',
        'brand-dark':    '#111111',
        'brand-darker':  '#0D0D0D',
        'brand-card':    '#161616',
        'brand-border':  '#222222',
        'brand-muted':   '#333333',
      },
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        body:    ['var(--font-body)', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-mesh':   'radial-gradient(at 40% 20%, #FF6B1A22 0px, transparent 50%), radial-gradient(at 80% 0%, #00A8FF22 0px, transparent 50%)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-slow': 'bounce 2s infinite',
      },
      boxShadow: {
        'glow-orange': '0 0 20px #FF6B1A44, 0 0 40px #FF6B1A22',
        'glow-blue':   '0 0 20px #00A8FF44, 0 0 40px #00A8FF22',
        'card':        '0 4px 24px rgba(0,0,0,0.4)',
        'card-hover':  '0 8px 40px rgba(0,0,0,0.6)',
      },
    },
  },
  plugins: [],
}

export default config
