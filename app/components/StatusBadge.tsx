import type { Creator } from '@/lib/supabase'

const CONFIG: Record<Creator['status'], { label: string; classes: string }> = {
  not_contacted: { label: 'Not Contacted', classes: 'bg-zinc-800 text-zinc-400' },
  in_discussion: { label: 'In Discussion', classes: 'bg-blue-500/15 text-blue-400' },
  collaborated:  { label: 'Collaborated',  classes: 'bg-emerald-500/15 text-emerald-400' },
  blacklisted:   { label: 'Blacklisted',   classes: 'bg-red-500/15 text-red-400' },
}

export default function StatusBadge({ status }: { status: Creator['status'] }) {
  const { label, classes } = CONFIG[status] ?? CONFIG.not_contacted
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${classes}`}>
      {label}
    </span>
  )
}
