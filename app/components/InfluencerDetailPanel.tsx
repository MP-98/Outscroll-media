'use client'

import { useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { X, ExternalLink, Mail, Phone, Pencil, Check, Loader2, BarChart2, TrendingUp } from 'lucide-react'
import type { NotionInfluencer } from '@/lib/notion'
import { Avatar, TIER_STYLES, formatNum } from './InfluencerCard'
import { saveInfluencerContact } from '@/lib/contacts'

function extractHandle(url: string | null): string | null {
  if (!url) return null
  try {
    const u = new URL(url)
    if (!u.hostname.includes('instagram.com')) return null
    return u.pathname.split('/').filter(Boolean)[0] ?? null
  } catch { return null }
}

type Draft = {
  email: string
  phone: string
  avgViews: string
  engagementRate: string
  rateCard: string
  brands: string
  notes: string
}

function makeDraft(inf: NotionInfluencer): Draft {
  return {
    email:          inf.email ?? '',
    phone:          inf.phone ?? '',
    avgViews:       inf.avgViews ?? '',
    engagementRate: inf.engagementRate ?? '',
    rateCard:       inf.commercials ?? '',
    brands:         inf.brandsWorkedWith.join(', '),
    notes:          inf.notes ?? '',
  }
}

// ─── sub-components ───────────────────────────────────────────────────────────

function SectionHeader({ title }: { title: string }) {
  return (
    <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--text-2)] mb-1 mt-6 first:mt-0">
      {title}
    </p>
  )
}

function Divider() {
  return <div className="h-px bg-[var(--border)]" />
}

/** A display row — label left, value right */
function Row({ label, icon, children }: { label: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <>
      <div className="flex items-center gap-3 py-3">
        <span className="flex items-center gap-2 text-sm text-[var(--text-2)] w-40 shrink-0">
          {icon && <span className="text-[var(--text-2)]">{icon}</span>}
          {label}
        </span>
        <div className="flex-1 min-w-0 text-sm font-medium text-[var(--text)]">{children}</div>
      </div>
      <Divider />
    </>
  )
}

/** Editable input row */
function InputRow({ label, icon, name, value, onChange, placeholder, type = 'text' }: {
  label: string; icon?: React.ReactNode; name: string; value: string
  onChange: (v: string) => void; placeholder?: string; type?: string
}) {
  return (
    <>
      <div className="flex items-center gap-3 py-3">
        <span className="flex items-center gap-2 text-sm text-[var(--text-2)] w-40 shrink-0">
          {icon && <span className="text-[var(--text-2)]">{icon}</span>}
          {label}
        </span>
        <input
          name={name}
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 bg-[var(--bg-input)] border border-[var(--border)] rounded-md px-3 py-1.5 text-sm text-[var(--text)] placeholder:text-[var(--text-3)] outline-none focus:border-[var(--border-focus)] transition-colors"
        />
      </div>
      <Divider />
    </>
  )
}

function Empty() {
  return <span className="text-[var(--text-3)] font-normal">—</span>
}

function Tags({ items }: { items: string[] }) {
  if (!items.length) return <Empty />
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map(b => (
        <span key={b} className="rounded-md bg-[var(--bg-input)] border border-[var(--border)] px-2.5 py-0.5 text-sm text-[var(--text)]">
          {b}
        </span>
      ))}
    </div>
  )
}

function MgmtBadge({ value }: { value: string | null }) {
  if (!value) return <Empty />
  if (value === 'Yes') return (
    <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/15 px-2.5 py-0.5 text-sm font-medium text-emerald-400">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Yes
    </span>
  )
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md bg-zinc-700/40 px-2.5 py-0.5 text-sm font-medium text-zinc-300">
      <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" /> {value}
    </span>
  )
}

// ─── main panel ───────────────────────────────────────────────────────────────

type Props = { influencer: NotionInfluencer | null; onClose: () => void }

export default function InfluencerDetailPanel({ influencer, onClose }: Props) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<Draft>({ email: '', phone: '', avgViews: '', engagementRate: '', rateCard: '', brands: '', notes: '' })
  const [saved, setSaved] = useState<Draft | null>(null)
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    setEditing(false)
    setSaved(null)
    if (influencer) setDraft(makeDraft(influencer))
  }, [influencer?.id])

  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { editing ? setEditing(false) : onClose() }
    }
    document.addEventListener('keydown', fn)
    return () => document.removeEventListener('keydown', fn)
  }, [onClose, editing])

  const open = !!influencer
  const inf = influencer
  const tier = TIER_STYLES[inf?.tierKey ?? '']
  const igHandle = extractHandle(inf?.link ?? null)

  const display = saved ?? (inf ? makeDraft(inf) : draft)
  const displayBrands = display.brands
    ? display.brands.split(',').map(b => b.trim()).filter(Boolean)
    : (inf?.brandsWorkedWith ?? [])

  function set(key: keyof Draft) { return (v: string) => setDraft(d => ({ ...d, [key]: v })) }

  function handleSave() {
    if (!inf) return
    startTransition(async () => {
      await saveInfluencerContact(inf.id, {
        email:          draft.email.trim() || null,
        phone:          draft.phone.trim() || null,
        avgViews:       draft.avgViews.trim() || null,
        engagementRate: draft.engagementRate.trim() || null,
        rateCard:       draft.rateCard.trim() || null,
        brands:         draft.brands.trim() || null,
        notes:          draft.notes.trim() || null,
      })
      setSaved({ ...draft })
      setEditing(false)
      router.refresh()
    })
  }

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={() => !editing && onClose()}
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px] transition-opacity duration-200 ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      />

      {/* Panel */}
      <div className={`fixed inset-y-0 right-0 z-50 flex w-full flex-col bg-[var(--bg-card)] shadow-2xl transition-transform duration-300 sm:w-[480px] border-l border-[var(--border)] ${open ? 'translate-x-0' : 'translate-x-full'}`}>
        {inf && (
          <>
            {tier && <div className={`h-[3px] w-full shrink-0 ${tier.bar}`} />}

            {/* ── Header ──────────────────────────────────── */}
            <div className="px-6 pt-4 pb-5 border-b border-[var(--border)] shrink-0">

              {/* Top bar: actions only */}
              <div className="flex justify-end items-center gap-1 mb-4">
                {!editing && (
                  <button onClick={() => { setDraft(makeDraft(inf)); setEditing(true) }}
                    className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--text-2)] hover:bg-[var(--bg-input)] hover:text-[var(--text)] transition-colors">
                    <Pencil size={11} /> Edit
                  </button>
                )}
                {inf.link && (
                  <a href={inf.link} target="_blank" rel="noopener noreferrer"
                    className="rounded-lg p-1.5 text-[var(--text-2)] hover:bg-[var(--bg-input)] hover:text-[var(--text)] transition-colors">
                    <ExternalLink size={15} />
                  </a>
                )}
                <button onClick={onClose}
                  className="rounded-lg p-1.5 text-[var(--text-2)] hover:bg-[var(--bg-input)] hover:text-[var(--text)] transition-colors">
                  <X size={15} />
                </button>
              </div>

              {/* Profile row */}
              <div className="flex items-center gap-4">
                <Avatar name={inf.name} link={inf.link} photoUrl={inf.photoUrl} size="lg" />
                <div className="min-w-0 flex-1">
                  <h2 className="text-xl font-bold text-[var(--text)] leading-tight truncate">{inf.name}</h2>
                  {inf.niche && (
                    <p className="text-sm text-[var(--text-2)] mt-0.5">{inf.niche}</p>
                  )}
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {inf.tierKey && tier && (
                      <span className={`rounded px-2 py-0.5 text-xs font-semibold ${tier.badge}`}>
                        {inf.tier ?? inf.tierKey}
                      </span>
                    )}
                    {inf.number != null && (
                      <span className="text-xs text-[var(--text-3)]">#{inf.number}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Stats row */}
              <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="rounded-lg bg-[var(--bg)] border border-[var(--border)] px-3 py-2.5">
                  <p className="text-lg font-bold text-[var(--text)] tabular-nums leading-none">
                    {inf.followers != null ? formatNum(inf.followers) : '—'}
                  </p>
                  <p className="text-[11px] text-[var(--text-2)] mt-1">Followers</p>
                </div>
                <div className="rounded-lg bg-[var(--bg)] border border-[var(--border)] px-3 py-2.5">
                  <p className="text-lg font-bold text-[var(--text)] leading-none">
                    {inf.avgViews ?? inf.avgReach ?? '—'}
                  </p>
                  <p className="text-[11px] text-[var(--text-2)] mt-1">Avg Views</p>
                </div>
                <div className="rounded-lg bg-[var(--bg)] border border-[var(--border)] px-3 py-2.5">
                  <p className="text-lg font-bold text-[var(--text)] leading-none">
                    {inf.engagementRate ?? '—'}
                  </p>
                  <p className="text-[11px] text-[var(--text-2)] mt-1">Engagement</p>
                </div>
              </div>

            </div>

            {/* ── Scrollable body ──────────────────────────── */}
            <div className="flex-1 overflow-y-auto px-6 pb-8 pt-2" style={{ scrollbarWidth: 'thin' }}>

              {/* ── CONTACT ── */}
              <SectionHeader title="Contact" />
              <Divider />

              {editing ? (
                <>
                  {/* Instagram read-only even in edit mode */}
                  <div className="flex items-center gap-3 py-3">
                    <span className="text-sm text-[var(--text-2)] w-40 shrink-0">Instagram</span>
                    <span className="text-sm text-[var(--text-2)]">{igHandle ? `@${igHandle}` : '—'}</span>
                  </div>
                  <Divider />
                  <InputRow label="Email" icon={<Mail size={13} />} name="email" value={draft.email} onChange={set('email')} type="email" placeholder="email@example.com" />
                  <InputRow label="Phone" icon={<Phone size={13} />} name="phone" value={draft.phone} onChange={set('phone')} type="tel" placeholder="+91 98765 43210" />
                  <InputRow label="Avg Views" icon={<BarChart2 size={13} />} name="avgViews" value={draft.avgViews} onChange={set('avgViews')} placeholder="e.g. 50K or 1.2M" />
                  <InputRow label="Engagement Rate" icon={<TrendingUp size={13} />} name="engagementRate" value={draft.engagementRate} onChange={set('engagementRate')} placeholder="e.g. 5.2%" />
                </>
              ) : (
                <>
                  <Row label="Instagram">
                    {igHandle ? (
                      <a href={inf.link!} target="_blank" rel="noopener noreferrer"
                        className="text-blue-400 hover:text-blue-300 flex items-center gap-1.5 transition-colors">
                        @{igHandle} <ExternalLink size={11} />
                      </a>
                    ) : <Empty />}
                  </Row>
                  <Row label="Email" icon={<Mail size={13} />}>
                    {display.email
                      ? <a href={`mailto:${display.email}`} className="text-blue-400 hover:text-blue-300 transition-colors">{display.email}</a>
                      : <Empty />}
                  </Row>
                  <Row label="Phone" icon={<Phone size={13} />}>
                    {display.phone
                      ? <a href={`tel:${display.phone}`} className="hover:text-[var(--text-2)] transition-colors">{display.phone}</a>
                      : <Empty />}
                  </Row>
                  <Row label="Avg Views" icon={<BarChart2 size={13} />}>
                    {display.avgViews ? display.avgViews : <Empty />}
                  </Row>
                  <Row label="Engagement Rate" icon={<TrendingUp size={13} />}>
                    {display.engagementRate ? display.engagementRate : <Empty />}
                  </Row>
                </>
              )}

              {/* ── COMMERCIAL ── */}
              <SectionHeader title="Commercial" />
              <Divider />
              {editing ? (
                <InputRow label="Rate Card" name="rateCard" value={draft.rateCard} onChange={set('rateCard')} placeholder="e.g. ₹15,000 per reel" />
              ) : (
                <Row label="Rate Card">
                  {(display.rateCard || inf.commercials) ? (display.rateCard || inf.commercials) : <Empty />}
                </Row>
              )}

              {/* ── BRANDS ── */}
              <SectionHeader title="Brands" />
              <Divider />
              {editing ? (
                <InputRow label="Brands" name="brands" value={draft.brands} onChange={set('brands')} placeholder="Nike, Adidas, Puma  (comma separated)" />
              ) : (
                <Row label="Worked With"><Tags items={displayBrands} /></Row>
              )}

              {/* ── MANAGEMENT ── */}
              <SectionHeader title="Management" />
              <Divider />
              <Row label="Open to Mgmt"><MgmtBadge value={inf.openToManagement} /></Row>
              <Row label="Currently Repped"><MgmtBadge value={inf.currentlyRepped} /></Row>

              {/* ── NOTES ── */}
              <SectionHeader title="Notes" />
              <Divider />
              {editing ? (
                <div className="py-3">
                  <textarea
                    value={draft.notes}
                    onChange={e => setDraft(d => ({ ...d, notes: e.target.value }))}
                    placeholder="Add a note about this creator…"
                    rows={4}
                    className="w-full bg-[var(--bg-input)] border border-[var(--border)] rounded-md px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--text-3)] outline-none focus:border-[var(--border-focus)] resize-none transition-colors"
                  />
                </div>
              ) : (
                <div className="py-3">
                  {display.notes
                    ? <p className="text-sm text-[var(--text-2)] leading-relaxed whitespace-pre-wrap">{display.notes}</p>
                    : <span className="text-sm text-[var(--text-3)]">—</span>}
                </div>
              )}

              {/* ── Save / Cancel ── */}
              {editing && (
                <div className="flex gap-2 pt-6">
                  <button
                    onClick={handleSave}
                    disabled={isPending}
                    className="flex items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-[var(--accent-text)] hover:opacity-90 disabled:opacity-50 transition-opacity"
                  >
                    {isPending ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
                    Save changes
                  </button>
                  <button
                    onClick={() => setEditing(false)}
                    className="rounded-lg px-4 py-2 text-sm font-medium text-[var(--text-2)] hover:text-[var(--text)] hover:bg-[var(--bg-input)] transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              )}

            </div>
          </>
        )}
      </div>
    </>
  )
}
