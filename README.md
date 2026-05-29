# 🏀 3x3 Galicia — Circuito de Baloncesto

Plataforma fullstack para gestionar el circuito gallego de baloncesto 3x3.

## Stack

- **Next.js 15** — App Router, Server Components, Server Actions
- **Supabase** — PostgreSQL, Auth, Realtime, Storage
- **Drizzle ORM** — Tipado + migraciones
- **TailwindCSS + shadcn/ui** — UI moderna
- **Vercel** — Hosting gratuito
- **Resend** — Emails transaccionales
- **PWA** — Instalable en móvil

---

## Setup en 15 minutos

### 1. Clonar e instalar

```bash
git clone <repo>
cd 3x3galicia
npm install
```

### 2. Crear proyecto en Supabase

1. Ve a [supabase.com](https://supabase.com) y crea un proyecto gratuito
2. Espera a que se aprovisione (~2 min)
3. Ve a **Settings → API** y copia:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` → `SUPABASE_SERVICE_ROLE_KEY`

### 3. Ejecutar el schema SQL

1. Ve a **SQL Editor** en tu proyecto Supabase
2. Copia el contenido de `supabase/migrations/001_initial_schema.sql`
3. Pega y ejecuta

### 4. Habilitar Realtime

En Supabase Dashboard → **Database → Replication**:
```sql
alter publication supabase_realtime add table public.matches;
alter publication supabase_realtime add table public.notifications;
```

### 5. Configurar Storage

En **Storage**, crea estos buckets públicos:
- `avatars`
- `team-logos`
- `tournament-banners`
- `media`

### 6. Variables de entorno

```bash
cp .env.example .env.local
# Rellena los valores con los de tu proyecto Supabase
```

### 7. Resend (emails)

1. Crea cuenta en [resend.com](https://resend.com)
2. Crea una API Key
3. Añade tu dominio (o usa el de sandbox para desarrollo)
4. Actualiza `RESEND_API_KEY` en `.env.local`

### 8. Primer superadmin

Después de registrarte en la app, ejecuta en Supabase SQL Editor:

```sql
update public.profiles
set role = 'superadmin'
where id = 'TU_USER_ID';
-- El User ID lo encuentras en Authentication → Users
```

### 9. Arrancar en local

```bash
npm run dev
# Abre http://localhost:3000
```

---

## Deploy en Vercel

```bash
# Instalar Vercel CLI
npm i -g vercel

# Deploy
vercel

# Configurar variables de entorno en vercel.com → tu proyecto → Settings → Environment Variables
```

O conecta el repo en [vercel.com/new](https://vercel.com/new) directamente.

---

## Estructura del proyecto

```
app/
├── page.tsx                    # Landing pública
├── live/page.tsx               # Partidos en vivo
├── ranking/page.tsx            # Ranking circuito
├── torneos/                    # Torneos públicos
├── inscripcion/                # Formulario inscripción
├── admin/torneos/[id]/         # Panel admin torneo
└── superadmin/dashboard/       # Panel superadmin

components/
├── shared/Navbar.tsx
├── shared/Footer.tsx
├── live-score/LiveScoreBoard.tsx
├── bracket/BracketViewer.tsx
└── tournament/RegistrationForm.tsx

lib/
├── supabase/client.ts         # Supabase browser
├── supabase/server.ts         # Supabase SSR
├── db/schema.ts               # Drizzle schema
├── actions/tournaments.ts     # Server actions torneos
├── actions/registrations.ts   # Server actions inscripciones
├── actions/matches.ts         # Server actions partidos
└── utils.ts                   # Utilidades

supabase/
└── migrations/001_initial_schema.sql
```

---

## Flujo de uso

### Organizar un torneo

1. **Superadmin** crea el torneo en `/admin/torneos/nuevo`
2. Cambia el estado a `open` para abrir inscripciones
3. Los equipos se inscriben via `/inscripcion?torneo=ID` o QR
4. El admin aprueba/rechaza inscripciones
5. Se genera el bracket automáticamente
6. El admin actualiza el marcador en tiempo real
7. Al finalizar, el ranking se actualiza automáticamente

### Flujo de inscripción (capitán)

1. Escanea QR o accede al link del torneo
2. Rellena el formulario con datos del equipo y jugadores
3. Recibe email de confirmación
4. Espera aprobación del admin
5. Recibe email de aprobación/rechazo

---

## Roadmap pendiente

- [ ] Generación automática de brackets completa
- [ ] Sistema de votación MVP
- [ ] Perfiles públicos de equipos y jugadores
- [ ] Galería de fotos por torneo
- [ ] Push notifications con OneSignal
- [ ] Dashboard superadmin con analytics (Recharts)
- [ ] Multiidioma ES/GL con next-intl
- [ ] QR de inscripción automático
- [ ] Streaming embed YouTube/Twitch
- [ ] Página de torneo pública completa

---

## Licencia

Privado — Circuito Galego de Baloncesto 3x3
