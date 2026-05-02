'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { useCallback } from 'react'
import { CATEGORIES } from '@/lib/supabase'

const STATUSES = [
  { value: '', label: 'All Statuses' },
  { value: 'not_contacted', label: 'Not Contacted' },
  { value: 'in_discussion', label: 'In Discussion' },
  { value: 'collaborated', label: 'Collaborated' },
  { value: 'blacklisted', label: 'Blacklisted' },
]

const PLATFORMS = [
  { value: '', label: 'All Platforms' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'youtube', label: 'YouTube' },
]

const SORT_OPTIONS = [
  { value: 'created_at', label: 'Recently Added' },
  { value: 'followers_count', label: 'Followers' },
  { value: 'engagement_rate', label: 'Engagement' },
  { value: 'median_views', label: 'Median Views' },
]

export default function FilterBar() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const set = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value) params.set(key, value)
      else params.delete(key)
      params.delete('page')
      router.push(`${pathname}?${params.toString()}`)
    },
    [router, pathname, searchParams]
  )

  const val = (key: string) => searchParams.get(key) ?? ''

  return (
    <div className="flex flex-wrap gap-2">
      <input
        type="text"
        placeholder="Search name or handle…"
        defaultValue={val('search')}
        onChange={(e) => set('search', e.target.value)}
        className="h-9 min-w-[200px] flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text)] placeholder:text-[var(--text-3)] focus:border-[var(--border-focus)] focus:outline-none"
      />
      <Sel value={val('category')} onChange={(v) => set('category', v)}>
        <option value="">All Categories</option>
        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
      </Sel>
      <Sel value={val('status')} onChange={(v) => set('status', v)}>
        {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
      </Sel>
      <Sel value={val('platform')} onChange={(v) => set('platform', v)}>
        {PLATFORMS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
      </Sel>
      <Sel value={val('sortBy') || 'created_at'} onChange={(v) => set('sortBy', v)}>
        {SORT_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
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
