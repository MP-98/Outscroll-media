'use client'

import { useState, useTransition } from 'react'
import { Trash2, Pencil } from 'lucide-react'
import type { Creator } from '@/lib/supabase'
import { deleteCreator, updateCreatorStatus } from '@/lib/actions'
import CreatorModal from './CreatorModal'

function formatNum(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
  return String(n)
}

function engagementColor(rate: number) {
  if (rate >= 6) return 'text-emerald-400'
  if (rate >= 3) return 'text-yellow-400'
  return 'text-[var(--text-3)]'
}

const STATUS_COLORS: Record<string, string> = {
  not_contacted: 'bg-zinc-700/50 text-zinc-400',
  in_discussion: 'bg-blue-500/15 text-blue-400',
  collaborated:  'bg-emerald-500/15 text-emerald-400',
  blacklisted:   'bg-red-500/15 text-red-400',
}

export default function CreatorTable({ creators }: { creators: Creator[] }) {
  const [editing, setEditing] = useState<Creator | null>(null)
  const [, startTransition] = useTransition()

  function handleDelete(id: string, name: string) {
    if (!confirm(`Delete ${name}? This cannot be undone.`)) return
    startTransition(() => { deleteCreator(id) })
  }

  if (creators.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-[var(--text-3)]">
        <p className="text-lg text-[var(--text-2)]">No creators found</p>
        <p className="mt-1 text-sm">Try adjusting your filters or add a new creator.</p>
      </div>
    )
  }

  return (
    <>
      {editing && <CreatorModal creator={editing} onClose={() => setEditing(null)} />}
      <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--bg-input)]">
              <Th>Creator</Th>
              <Th>Category</Th>
              <Th>Platforms</Th>
              <Th align="right">Followers</Th>
              <Th align="right">Engagement</Th>
              <Th align="right">Med. Views</Th>
              <Th>Status</Th>
              <Th />
            </tr>
          </thead>
          <tbody>
            {creators.map((c) => (
              <tr key={c.id} className="border-b border-[var(--border)] transition-colors hover:bg-[var(--bg-hover)]">
                <td className="px-4 py-3">
                  <div className="font-medium text-[var(--text)]">{c.name}</div>
                  {c.email && <div className="text-xs text-[var(--text-3)] mt-0.5">{c.email}</div>}
                </td>
                <td className="px-4 py-3 text-[var(--text-2)]">
                  <div>{c.main_category}</div>
                  {c.sub_niches?.length > 0 && (
                    <div className="text-xs text-[var(--text-3)] mt-0.5 truncate max-w-[140px]">
                      {c.sub_niches.slice(0, 2).join(', ')}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1.5 text-[var(--text-2)]">
                    {c.handle_instagram && <span className="rounded bg-[var(--bg-input)] px-1.5 py-0.5 text-xs">IG</span>}
                    {c.handle_youtube && <span className="rounded bg-[var(--bg-input)] px-1.5 py-0.5 text-xs">YT</span>}
                    {c.handle_tiktok && <span className="rounded bg-[var(--bg-input)] px-1.5 py-0.5 text-xs">TT</span>}
                  </div>
                </td>
                <td className="px-4 py-3 text-right text-[var(--text)] tabular-nums">
                  {formatNum(c.followers_count ?? 0)}
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  <span className={engagementColor(c.engagement_rate)}>
                    {c.engagement_rate?.toFixed(1)}%
                  </span>
                </td>
                <td className="px-4 py-3 text-right text-[var(--text-2)] tabular-nums">
                  {formatNum(c.median_views ?? 0)}
                </td>
                <td className="px-4 py-3">
                  <StatusSelect creator={c} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2 justify-end">
                    <button onClick={() => setEditing(c)} className="rounded p-1 text-[var(--text-3)] hover:text-[var(--text)] transition-colors">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => handleDelete(c.id, c.name)} className="rounded p-1 text-[var(--text-3)] hover:text-red-400 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

function Th({ children, align }: { children?: React.ReactNode; align?: 'right' }) {
  return (
    <th className={`px-4 py-3 text-xs font-medium uppercase tracking-wider text-[var(--text-3)] ${align === 'right' ? 'text-right' : 'text-left'}`}>
      {children}
    </th>
  )
}

function StatusSelect({ creator }: { creator: Creator }) {
  const [, startTransition] = useTransition()
  const color = STATUS_COLORS[creator.status] ?? ''
  return (
    <select
      value={creator.status}
      onChange={(e) => startTransition(() => { updateCreatorStatus(creator.id, e.target.value as Creator['status']) })}
      className={`rounded-lg border border-[var(--border)] bg-transparent px-2 py-1 text-xs focus:outline-none hover:border-[var(--border-focus)] ${color}`}
    >
      <option value="not_contacted">Not Contacted</option>
      <option value="in_discussion">In Discussion</option>
      <option value="collaborated">Collaborated</option>
      <option value="blacklisted">Blacklisted</option>
    </select>
  )
}
