'use client'

import { useTransition, useRef } from 'react'
import { X } from 'lucide-react'
import { createCreator, updateCreator } from '@/lib/actions'
import { CATEGORIES, type Creator } from '@/lib/supabase'

type Props = { creator?: Creator | null; onClose: () => void }

export default function CreatorModal({ creator, onClose }: Props) {
  const [pending, startTransition] = useTransition()
  const formRef = useRef<HTMLFormElement>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)

    const input = {
      name: String(fd.get('name') ?? ''),
      handle_instagram: String(fd.get('handle_instagram') ?? '') || null,
      handle_tiktok: String(fd.get('handle_tiktok') ?? '') || null,
      handle_youtube: String(fd.get('handle_youtube') ?? '') || null,
      email: String(fd.get('email') ?? '') || null,
      main_category: String(fd.get('main_category') ?? ''),
      sub_niches: String(fd.get('sub_niches') ?? '').split(',').map((s) => s.trim()).filter(Boolean),
      platforms: [
        fd.get('handle_instagram') ? 'instagram' : null,
        fd.get('handle_tiktok') ? 'tiktok' : null,
        fd.get('handle_youtube') ? 'youtube' : null,
      ].filter(Boolean) as string[],
      followers_count: Number(fd.get('followers_count') ?? 0),
      engagement_rate: Number(fd.get('engagement_rate') ?? 0),
      median_views: Number(fd.get('median_views') ?? 0),
      avg_likes: Number(fd.get('avg_likes') ?? 0),
      avg_comments: Number(fd.get('avg_comments') ?? 0),
      country: String(fd.get('country') ?? 'India'),
      language: String(fd.get('language') ?? 'Hindi/English'),
      bio: String(fd.get('bio') ?? '') || null,
      notes: String(fd.get('notes') ?? '') || null,
      status: (fd.get('status') ?? 'not_contacted') as Creator['status'],
      added_by: String(fd.get('added_by') ?? '') || null,
      profile_image_url: null,
      top_hashtags: [],
      last_synced_at: null,
      external_id: null,
    }

    startTransition(async () => {
      if (creator) await updateCreator(creator.id, input)
      else await createCreator(input)
      onClose()
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-4">
          <h2 className="text-lg font-semibold text-[var(--text)]">
            {creator ? 'Edit Creator' : 'Add Creator'}
          </h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-[var(--text-3)] hover:bg-[var(--bg-input)] hover:text-[var(--text)] transition-colors">
            <X size={18} />
          </button>
        </div>

        <form ref={formRef} onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
          <Sec label="Basic Info">
            <Row2>
              <Field label="Name *" name="name" defaultValue={creator?.name} required />
              <Field label="Email" name="email" type="email" defaultValue={creator?.email ?? ''} />
            </Row2>
            <Row2>
              <Field label="Country" name="country" defaultValue={creator?.country ?? 'India'} />
              <Field label="Language" name="language" defaultValue={creator?.language ?? 'Hindi/English'} />
            </Row2>
          </Sec>

          <Sec label="Handles">
            <Row3>
              <Field label="Instagram" name="handle_instagram" placeholder="username" defaultValue={creator?.handle_instagram ?? ''} />
              <Field label="TikTok" name="handle_tiktok" placeholder="username" defaultValue={creator?.handle_tiktok ?? ''} />
              <Field label="YouTube" name="handle_youtube" placeholder="channel" defaultValue={creator?.handle_youtube ?? ''} />
            </Row3>
          </Sec>

          <Sec label="Category">
            <Row2>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-[var(--text-2)]">Main Category *</label>
                <select name="main_category" defaultValue={creator?.main_category ?? ''} required
                  className="h-9 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text)] focus:outline-none">
                  <option value="">Select…</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <Field label="Sub-niches (comma separated)" name="sub_niches" defaultValue={creator?.sub_niches?.join(', ') ?? ''} placeholder="e.g. Yoga, Wellness" />
            </Row2>
          </Sec>

          <Sec label="Metrics">
            <Row3>
              <Field label="Followers" name="followers_count" type="number" defaultValue={creator?.followers_count ?? 0} />
              <Field label="Engagement %" name="engagement_rate" type="number" step="0.01" defaultValue={creator?.engagement_rate ?? 0} />
              <Field label="Median Views" name="median_views" type="number" defaultValue={creator?.median_views ?? 0} />
            </Row3>
            <Row2>
              <Field label="Avg. Likes" name="avg_likes" type="number" defaultValue={creator?.avg_likes ?? 0} />
              <Field label="Avg. Comments" name="avg_comments" type="number" defaultValue={creator?.avg_comments ?? 0} />
            </Row2>
          </Sec>

          <Sec label="Status & Notes">
            <Row2>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-[var(--text-2)]">Status</label>
                <select name="status" defaultValue={creator?.status ?? 'not_contacted'}
                  className="h-9 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text)] focus:outline-none">
                  <option value="not_contacted">Not Contacted</option>
                  <option value="in_discussion">In Discussion</option>
                  <option value="collaborated">Collaborated</option>
                  <option value="blacklisted">Blacklisted</option>
                </select>
              </div>
              <Field label="Added By" name="added_by" defaultValue={creator?.added_by ?? ''} />
            </Row2>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-[var(--text-2)]">Bio</label>
              <textarea name="bio" rows={2} defaultValue={creator?.bio ?? ''}
                className="rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text)] focus:outline-none resize-none" />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-[var(--text-2)]">Notes</label>
              <textarea name="notes" rows={2} defaultValue={creator?.notes ?? ''}
                className="rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text)] focus:outline-none resize-none" />
            </div>
          </Sec>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm text-[var(--text-2)] hover:text-[var(--text)] transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={pending}
              className="rounded-lg bg-[var(--accent)] px-5 py-2 text-sm font-medium text-[var(--accent-text)] transition-opacity hover:opacity-90 disabled:opacity-50">
              {pending ? 'Saving…' : creator ? 'Save Changes' : 'Add Creator'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Sec({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-3 text-[11px] font-medium uppercase tracking-widest text-[var(--text-3)]">{label}</p>
      <div className="space-y-3">{children}</div>
    </div>
  )
}
function Row2({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>
}
function Row3({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">{children}</div>
}
function Field({ label, name, type = 'text', defaultValue, placeholder, required, step }: {
  label: string; name: string; type?: string; defaultValue?: string | number;
  placeholder?: string; required?: boolean; step?: string
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs text-[var(--text-2)]">{label}</label>
      <input type={type} name={name} defaultValue={defaultValue} placeholder={placeholder}
        required={required} step={step}
        className="h-9 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text)] placeholder:text-[var(--text-3)] focus:border-[var(--border-focus)] focus:outline-none" />
    </div>
  )
}
