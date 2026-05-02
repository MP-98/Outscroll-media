import type { DashboardStats } from '@/lib/queries'

function formatNum(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
  return String(n)
}

export default function StatsBar({ stats }: { stats: DashboardStats }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <StatCard label="Total Creators" value={String(stats.total)} />
      <StatCard label="Total Reach" value={formatNum(stats.totalFollowers)} />
      <StatCard label="Avg. Engagement" value={`${stats.avgEngagement.toFixed(1)}%`} />
      <StatCard label="Collaborated" value={String(stats.byStatus['collaborated'] ?? 0)} sub={`of ${stats.total}`} />
    </div>
  )
}

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-5 py-4">
      <p className="text-xs text-[var(--text-3)] uppercase tracking-wider">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-[var(--text)]">
        {value}
        {sub && <span className="ml-1.5 text-sm font-normal text-[var(--text-2)]">{sub}</span>}
      </p>
    </div>
  )
}
