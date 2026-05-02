'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { useCallback } from 'react'

type Props = { tiers: string[]; niches: string[] }

export default function InfluencerFilters({ tiers, niches }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const set = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value) params.set(key, value)
      else params.delete(key)
      router.push(`${pathname}?${params.toString()}`)
    },
    [router, pathname, searchParams]
  )

  const val = (key: string) => searchParams.get(key) ?? ''

  return (
    <div className="flex flex-wrap gap-2">
      <input
        type="text"
        placeholder="Search name, niche, brand…"
        defaultValue={val('search')}
        onChange={(e) => set('search', e.target.value)}
        className="h-9 min-w-[200px] flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text)] placeholder:text-[var(--text-3)] focus:border-[var(--border-focus)] focus:outline-none"
      />
      <Sel value={val('tier')} onChange={(v) => set('tier', v)}>
        <option value="">All Tiers</option>
        {tiers.map((t) => <option key={t} value={t}>{t}</option>)}
      </Sel>
      <Sel value={val('niche')} onChange={(v) => set('niche', v)}>
        <option value="">All Niches</option>
        {niches.map((n) => <option key={n} value={n}>{n}</option>)}
      </Sel>
      <Sel value={val('mgmt')} onChange={(v) => set('mgmt', v)}>
        <option value="">Any Mgmt Status</option>
        <option value="yes">Open to Management</option>
      </Sel>
    </div>
  )
}

function Sel({ value, onChange, children }: { value: string; onChange: (v: string) => void; children: React.ReactNode }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-9 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text)] focus:border-[var(--border-focus)] focus:outline-none"
    >
      {children}
    </select>
  )
}
