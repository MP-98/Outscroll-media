import { Suspense } from 'react'
import { getCreators, getStats, type CreatorFilters } from '@/lib/queries'
import StatsBar from './components/StatsBar'
import FilterBar from './components/FilterBar'
import CreatorTable from './components/CreatorTable'
import AddCreatorButton from './components/AddCreatorButton'

type SearchParams = Promise<Record<string, string | undefined>>

export default async function Home({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams

  const filters: CreatorFilters = {
    search: params.search,
    category: params.category,
    status: params.status,
    platform: params.platform,
    sortBy: params.sortBy as CreatorFilters['sortBy'],
    sortDir: (params.sortDir as 'asc' | 'desc') ?? 'desc',
    page: params.page ? Number(params.page) : 1,
    pageSize: 50,
  }

  const [{ creators, total }, stats] = await Promise.all([
    getCreators(filters),
    getStats(),
  ])

  return (
    <div className="min-h-screen bg-[var(--bg)] px-6 py-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-[var(--text)]">Managed Creators</h1>
            <p className="mt-1 text-sm text-[var(--text-2)]">
              {total} creator{total !== 1 ? 's' : ''}
              {filters.search || filters.category || filters.status || filters.platform
                ? ' matching filters'
                : ' total'}
            </p>
          </div>
          <AddCreatorButton />
        </div>

        <StatsBar stats={stats} />

        <Suspense>
          <FilterBar />
        </Suspense>

        <CreatorTable creators={creators} />

        {total > 50 && (
          <Pagination total={total} page={filters.page ?? 1} pageSize={50} params={params} />
        )}
      </div>
    </div>
  )
}

function Pagination({ total, page, pageSize, params }: {
  total: number; page: number; pageSize: number; params: Record<string, string | undefined>
}) {
  const totalPages = Math.ceil(total / pageSize)
  function buildUrl(p: number) {
    const q = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v != null)) as Record<string, string>
    )
    q.set('page', String(p))
    return `/?${q.toString()}`
  }
  return (
    <div className="flex items-center justify-between text-sm text-[var(--text-2)]">
      <span>Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} of {total}</span>
      <div className="flex gap-2">
        {page > 1 && (
          <a href={buildUrl(page - 1)} className="rounded-lg border border-[var(--border)] px-3 py-1.5 hover:text-[var(--text)] transition-colors">Previous</a>
        )}
        {page < totalPages && (
          <a href={buildUrl(page + 1)} className="rounded-lg border border-[var(--border)] px-3 py-1.5 hover:text-[var(--text)] transition-colors">Next</a>
        )}
      </div>
    </div>
  )
}
