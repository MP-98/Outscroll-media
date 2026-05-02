'use client'

import { useState, useCallback } from 'react'
import type { NotionInfluencer } from '@/lib/notion'
import InfluencerCard, { COLS } from './InfluencerCard'
import InfluencerDetailPanel from './InfluencerDetailPanel'

const HEADERS = ['Creator', 'Tier', 'Followers', 'Avg Views', 'Status']

export default function InfluencerGrid({ influencers }: { influencers: NotionInfluencer[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const close = useCallback(() => setSelectedId(null), [])

  // Always look up from latest props so router.refresh() gives fresh contact data
  const selected = influencers.find(i => i.id === selectedId) ?? null

  if (influencers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <p className="text-base text-[var(--text-2)]">No influencers found</p>
        <p className="mt-1 text-sm text-[var(--text-3)]">Try adjusting your search or filters.</p>
      </div>
    )
  }

  return (
    <>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] overflow-hidden overflow-x-auto">
        <div
          className="grid gap-x-4 px-4 pl-7 py-2.5 border-b border-[var(--border)] bg-[var(--bg)]"
          style={{ gridTemplateColumns: COLS }}
        >
          {HEADERS.map(h => (
            <span key={h} className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-3)]">
              {h}
            </span>
          ))}
        </div>

        {influencers.map(inf => (
          <InfluencerCard key={inf.id} influencer={inf} onClick={() => setSelectedId(inf.id)} />
        ))}
      </div>

      <InfluencerDetailPanel influencer={selected} onClose={close} />
    </>
  )
}
