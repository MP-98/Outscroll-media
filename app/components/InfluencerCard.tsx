'use client'

import { useState } from 'react'
import type { NotionInfluencer } from '@/lib/notion'
import { ExternalLink } from 'lucide-react'

function formatNum(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
  return String(n)
}

const TIER_STYLES: Record<string, { badge: string; bar: string; dot: string }> = {
  Nano:  { badge: 'bg-zinc-500/20 text-zinc-300',     bar: 'bg-zinc-500',   dot: 'bg-zinc-500' },
  Micro: { badge: 'bg-blue-500/20 text-blue-300',     bar: 'bg-blue-500',   dot: 'bg-blue-500' },
  Mid:   { badge: 'bg-violet-500/20 text-violet-300', bar: 'bg-violet-500', dot: 'bg-violet-500' },
  Macro: { badge: 'bg-orange-500/20 text-orange-300', bar: 'bg-orange-500', dot: 'bg-orange-500' },
  Mega:  { badge: 'bg-pink-500/20 text-pink-300',     bar: 'bg-pink-500',   dot: 'bg-pink-500' },
}

const LEVEL_DOT: Record<string, string> = {
  High: 'bg-emerald-400', Excellent: 'bg-emerald-400', Good: 'bg-emerald-400',
  Medium: 'bg-yellow-400', Average: 'bg-yellow-400',
  Low: 'bg-red-400', Poor: 'bg-red-400',
}

const AVATAR_COLORS = [
  'bg-violet-500', 'bg-blue-500', 'bg-emerald-500',
  'bg-orange-500', 'bg-pink-500', 'bg-teal-500', 'bg-indigo-500', 'bg-rose-500',
]
function avatarColor(name: string) {
  let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) & 0xffff
  return AVATAR_COLORS[h % AVATAR_COLORS.length]
}
function initials(name: string) {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
}
function extractInstagramUsername(url: string | null): string | null {
  if (!url) return null
  try {
    const u = new URL(url)
    if (!u.hostname.includes('instagram.com')) return null
    return u.pathname.split('/').filter(Boolean)[0] ?? null
  } catch { return null }
}
function extractUsername(url: string | null): string | null {
  return extractInstagramUsername(url)
}

type AvatarProps = { name: string; link: string | null; photoUrl?: string | null; size?: 'sm' | 'md' | 'lg' }

function Avatar({ name, link, photoUrl, size = 'md' }: AvatarProps) {
  const [photoFailed, setPhotoFailed] = useState(false)
  const [igFailed, setIgFailed] = useState(false)
  const username = extractInstagramUsername(link)
  const dim = size === 'lg' ? 'h-16 w-16 text-base' : size === 'sm' ? 'h-7 w-7 text-[10px]' : 'h-9 w-9 text-xs'
  const cls = `${dim} rounded-full object-cover shrink-0 ring-1 ring-[var(--border)]`

  // 1. Direct photo URL from Notion
  if (photoUrl && !photoFailed) {
    return <img src={photoUrl} alt={name} onError={() => setPhotoFailed(true)} className={cls} />
  }
  // 2. Instagram profile via unavatar.io
  if (username && !igFailed) {
    return <img src={`https://unavatar.io/instagram/${username}`} alt={name} onError={() => setIgFailed(true)} className={cls} />
  }
  // 3. Colored initials
  return (
    <div className={`${dim} rounded-full shrink-0 flex items-center justify-center font-bold text-white ${avatarColor(name)}`}>
      {initials(name)}
    </div>
  )
}

export { Avatar, extractUsername, TIER_STYLES, LEVEL_DOT, formatNum }

// 5 columns: Creator (name+niche) | Tier | Followers | Avg Views | Status
const COLS = 'minmax(0,2fr) 80px 96px 110px 100px'

type Props = { influencer: NotionInfluencer; onClick: () => void }

export default function InfluencerCard({ influencer: inf, onClick }: Props) {
  const tier = TIER_STYLES[inf.tierKey ?? '']
  const avgViews = inf.avgViews ?? inf.avgReach

  return (
    <div
      onClick={onClick}
      className="group relative grid items-center gap-x-4 px-4 py-3.5 border-b border-[var(--border)] last:border-0 cursor-pointer hover:bg-[var(--bg-hover)] transition-colors duration-100"
      style={{ gridTemplateColumns: COLS }}
    >
      {/* Tier left accent */}
      {tier && (
        <div className={`absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full ${tier.bar} opacity-70`} />
      )}

      {/* Creator: avatar + name + niche */}
      <div className="flex items-center gap-3 pl-2 min-w-0">
        <Avatar name={inf.name} link={inf.link} photoUrl={inf.photoUrl} />
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="font-medium text-sm text-[var(--text)] truncate">{inf.name}</span>
            {inf.link && (
              <a href={inf.link} target="_blank" rel="noopener noreferrer"
                onClick={e => e.stopPropagation()}
                className="shrink-0 text-[var(--text-3)] hover:text-[var(--text-2)] opacity-0 group-hover:opacity-100 transition-opacity">
                <ExternalLink size={11} />
              </a>
            )}
          </div>
          {inf.niche && <span className="text-xs text-[var(--text-2)] truncate block mt-0.5">{inf.niche}</span>}
        </div>
      </div>

      {/* Tier */}
      <div className="flex items-center">
        {inf.tierKey ? (
          <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wide ${tier?.badge ?? 'bg-zinc-700/30 text-zinc-400'}`}>
            {inf.tierKey}
          </span>
        ) : <span className="text-xs text-[var(--text-3)]">—</span>}
      </div>

      {/* Followers */}
      <div className="flex items-center">
        <span className="text-sm font-semibold text-[var(--text)] tabular-nums">
          {inf.followers != null ? formatNum(inf.followers) : <span className="text-[var(--text-3)]">—</span>}
        </span>
      </div>

      {/* Avg Views */}
      <div className="flex items-center">
        <span className="text-sm font-medium text-[var(--text-2)] tabular-nums">
          {avgViews ?? <span className="text-[var(--text-3)]">—</span>}
        </span>
      </div>

      {/* Status */}
      <div className="flex items-center gap-1">
        {inf.openToManagement === 'Yes' && (
          <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-400 tracking-wide">
            OPEN
          </span>
        )}
        {inf.currentlyRepped === 'Yes' && (
          <span className="rounded-full bg-blue-500/10 border border-blue-500/20 px-1.5 py-0.5 text-[9px] font-semibold text-blue-400 tracking-wide">
            REPPED
          </span>
        )}
      </div>
    </div>
  )
}

export { COLS }
