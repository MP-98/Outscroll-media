'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { RefreshCw } from 'lucide-react'

export default function RefreshButton() {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  return (
    <button
      onClick={() => startTransition(() => router.refresh())}
      disabled={pending}
      title="Refresh from Notion"
      className="flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-sm text-[var(--text-2)] transition-colors hover:bg-[var(--bg-input)] hover:text-[var(--text)] disabled:opacity-50"
    >
      <RefreshCw size={14} className={pending ? 'animate-spin' : ''} />
      Refresh
    </button>
  )
}
