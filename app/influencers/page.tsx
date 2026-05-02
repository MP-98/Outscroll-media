import { Suspense } from 'react'
import { getNotionInfluencers } from '@/lib/notion'
import { getInfluencerContacts } from '@/lib/contacts'
import InfluencerGrid from '@/app/components/InfluencerGrid'
import InfluencerFilters from '@/app/components/InfluencerFilters'
import AddInfluencerButton from '@/app/components/AddInfluencerButton'
import RefreshButton from '@/app/components/RefreshButton'

export const dynamic = 'force-dynamic'

type SearchParams = Promise<Record<string, string | undefined>>

export default async function InfluencersPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const search = params.search?.toLowerCase() ?? ''
  const filterTier = params.tier ?? ''
  const filterNiche = params.niche ?? ''
  const filterMgmt = params.mgmt ?? ''

  let all: Awaited<ReturnType<typeof getNotionInfluencers>> = []
  let error: string | null = null

  try {
    const [notion, contacts] = await Promise.all([
      getNotionInfluencers(),
      getInfluencerContacts().catch(() => []),
    ])
    const contactMap = new Map(contacts.map(c => [c.notion_id, c]))
    all = notion.map(inf => {
      const c = contactMap.get(inf.id)
      return {
        ...inf,
        email:          inf.email    ?? c?.email    ?? null,
        phone:          inf.phone    ?? c?.phone    ?? null,
        photoUrl:       inf.photoUrl ?? c?.photo_url ?? null,
        avgViews:       c?.avg_views ?? null,
        engagementRate: c?.engagement_rate ?? null,
        commercials:    c?.rate_card ?? inf.commercials,
        brandsWorkedWith: c?.brands
          ? c.brands.split(',').map(b => b.trim()).filter(Boolean)
          : inf.brandsWorkedWith,
        notes: c?.notes ?? inf.notes,
      }
    })
  } catch (e) {
    error = e instanceof Error ? e.message : 'Unknown error fetching from Notion'
  }

  const influencers = all.filter((inf) => {
    if (search) {
      const hay = [inf.name, inf.niche, inf.notes, inf.contentPov, ...inf.brandsWorkedWith, ...inf.brandCategory]
        .filter(Boolean).join(' ').toLowerCase()
      if (!hay.includes(search)) return false
    }
    if (filterTier && inf.tierKey !== filterTier) return false
    if (filterNiche && inf.niche !== filterNiche) return false
    if (filterMgmt === 'yes' && inf.openToManagement !== 'Yes') return false
    return true
  })

  const tierKeys = [...new Set(all.map((i) => i.tierKey).filter(Boolean))].sort() as string[]
  const niches = [...new Set(all.map((i) => i.niche).filter(Boolean))].sort() as string[]

  return (
    <div className="min-h-screen bg-[var(--bg)] px-6 py-8">
      <div className="mx-auto max-w-[1400px] space-y-6">

        {/* Header */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-semibold text-[var(--text)]">Influencer Vault</h1>
            <p className="mt-1 text-sm text-[var(--text-2)]">
              {error
                ? 'Could not load data'
                : influencers.length === all.length
                  ? `${all.length} influencers · live from Notion`
                  : `${influencers.length} of ${all.length} matching`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <RefreshButton />
            <AddInfluencerButton />
          </div>
        </div>

        {/* Error banner */}
        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-4 text-sm text-red-400">
            <span className="font-medium">Notion fetch failed: </span>{error}
          </div>
        )}

        {/* Stats */}
        {!error && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCard label="Total" value={String(all.length)} />
            <StatCard label="Open to Mgmt" value={String(all.filter((i) => i.openToManagement === 'Yes').length)} />
            <StatCard label="Currently Repped" value={String(all.filter((i) => i.currentlyRepped === 'Yes').length)} />
            <StatCard label="High Fitness" value={String(all.filter((i) => i.fitnessLevel === 'High').length)} />
          </div>
        )}

        {/* Filters */}
        <Suspense>
          <InfluencerFilters tiers={tierKeys} niches={niches} />
        </Suspense>

        {/* Grid */}
        <InfluencerGrid influencers={influencers} />
      </div>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-5 py-4">
      <p className="text-xs text-[var(--text-3)] uppercase tracking-wider">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-[var(--text)]">{value}</p>
    </div>
  )
}
