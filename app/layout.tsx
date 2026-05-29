import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: '3x3 Galicia — Circuito de Baloncesto',
    template: '%s | 3x3 Galicia',
  },
  description: 'Plataforma oficial del circuito gallego de baloncesto 3x3. Torneos, rankings, resultados en vivo y estadísticas.',
  keywords: ['baloncesto 3x3', 'Galicia', 'circuito', 'torneos', 'basketball'],
  authors: [{ name: '3x3 Galicia' }],
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: '3x3 Galicia',
  },
  openGraph: {
    type: 'website',
    locale: 'es_ES',
    siteName: '3x3 Galicia',
    title: '3x3 Galicia — Circuito de Baloncesto',
    description: 'Plataforma oficial del circuito gallego de baloncesto 3x3.',
  },
  twitter: {
    card: 'summary_large_image',
    title: '3x3 Galicia',
    description: 'Circuito gallego de baloncesto 3x3',
  },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = {
  themeColor: '#0A0A0A',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="bg-brand-black text-white font-body antialiased min-h-screen">
        {children}
      </body>
    </html>
  )
}
