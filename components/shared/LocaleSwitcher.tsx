'use client'
import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

export function LocaleSwitcher({ current = 'es' }: { current?: string }) {
  const [isPending, start] = useTransition()
  const router             = useRouter()

  const setLocale = (locale: string) => {
    document.cookie = `locale=${locale};path=/;max-age=31536000`
    start(() => { router.refresh() })
  }

  return (
    <div className="flex items-center gap-1 p-1 rounded-lg bg-brand-darker border border-brand-border">
      {(['es', 'gl'] as const).map(locale => (
        <button
          key={locale}
          onClick={() => setLocale(locale)}
          disabled={isPending || current === locale}
          className={cn(
            'px-2.5 py-1 rounded-md text-xs font-display font-700 uppercase tracking-wider transition-all',
            current === locale
              ? 'bg-brand-orange text-white'
              : 'text-zinc-500 hover:text-white',
          )}
        >
          {locale}
        </button>
      ))}
    </div>
  )
}
