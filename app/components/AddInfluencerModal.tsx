'use client'

import { useTransition, useRef } from 'react'
import { X } from 'lucide-react'
import { addInfluencerToNotion, type AddInfluencerInput } from '@/lib/notion-write'
import { useRouter } from 'next/navigation'

const TIERS = ['Nano', 'Micro', 'Mid', 'Macro', 'Mega']
const LEVELS = ['High', 'Medium', 'Low', 'Excellent', 'Good', 'Average', 'Poor']
const YES_NO = ['Yes', 'No']

export default function AddInfluencerModal({ onClose }: { onClose: () => void }) {
  const [pending, startTransition] = useTransition()
  const formRef = useRef<HTMLFormElement>(null)
  const router = useRouter()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const get = (k: string) => (fd.get(k) as string)?.trim() || undefined

    const input: AddInfluencerInput = {
      name: get('name') ?? '',
      link: get('link'),
      followers: fd.get('followers') ? Number(fd.get('followers')) : undefined,
      tier: get('tier'),
      niche: get('niche'),
      avgReach: get('avgReach'),
      commercials: get('commercials'),
      notes: get('notes'),
      contentPov: get('contentPov'),
      potentialCollabIdeas: get('potentialCollabIdeas'),
      englishLevel: get('englishLevel'),
      fitnessLevel: get('fitnessLevel'),
      looksPresentation: get('looksPresentation'),
      backgroundQuality: get('backgroundQuality'),
      currentlyRepped: get('currentlyRepped'),
      openToManagement: get('openToManagement'),
    }

    startTransition(async () => {
      await addInfluencerToNotion(input)
      router.refresh()
      onClose()
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-4">
          <h2 className="text-lg font-semibold text-[var(--text)]">Add to Notion Vault</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-[var(--text-3)] hover:bg-[var(--bg-input)] hover:text-[var(--text)] transition-colors">
            <X size={18} />
          </button>
        </div>

        <form ref={formRef} onSubmit={handleSubmit} className="px-6 py-5 space-y-5">

          <Sec label="Basic Info">
            <Grid cols={2}>
              <Field label="Influencer Name *" name="name" required />
              <Field label="Profile Link (URL)" name="link" type="url" placeholder="https://instagram.com/..." />
            </Grid>
            <Grid cols={3}>
              <Field label="Followers" name="followers" type="number" placeholder="45000" />
              <Select label="Tier" name="tier" options={TIERS} />
              <Field label="Niche" name="niche" placeholder="Fitness" />
            </Grid>
          </Sec>

          <Sec label="Metrics">
            <Grid cols={2}>
              <Field label="Avg Reach" name="avgReach" placeholder="12K" />
              <Field label="Commercials" name="commercials" placeholder="₹15,000/post" />
            </Grid>
          </Sec>

          <Sec label="Quality Ratings">
            <Grid cols={2}>
              <Select label="English Level" name="englishLevel" options={LEVELS} />
              <Select label="Fitness Level" name="fitnessLevel" options={LEVELS} />
              <Select label="Looks / Presentation" name="looksPresentation" options={LEVELS} />
              <Select label="Background Quality" name="backgroundQuality" options={LEVELS} />
            </Grid>
          </Sec>

          <Sec label="Management">
            <Grid cols={2}>
              <Select label="Open to Management" name="openToManagement" options={YES_NO} />
              <Select label="Currently Repped" name="currentlyRepped" options={YES_NO} />
            </Grid>
          </Sec>

          <Sec label="Notes">
            <Textarea label="Notes" name="notes" />
            <Textarea label="Content POV" name="contentPov" />
            <Textarea label="Potential Collab Ideas" name="potentialCollabIdeas" />
          </Sec>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm text-[var(--text-2)] hover:text-[var(--text)] transition-colors">
              Cancel
            </button>
            <button
              type="submit"
              disabled={pending}
              className="rounded-lg bg-[var(--accent)] px-5 py-2 text-sm font-medium text-[var(--accent-text)] transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {pending ? 'Adding to Notion…' : 'Add Influencer'}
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

function Grid({ cols, children }: { cols: 2 | 3; children: React.ReactNode }) {
  return (
    <div className={`grid gap-3 ${cols === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}>
      {children}
    </div>
  )
}

function Field({ label, name, type = 'text', placeholder, required }: {
  label: string; name: string; type?: string; placeholder?: string; required?: boolean
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs text-[var(--text-2)]">{label}</label>
      <input
        type={type}
        name={name}
        placeholder={placeholder}
        required={required}
        className="h-9 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text)] placeholder:text-[var(--text-3)] focus:border-[var(--border-focus)] focus:outline-none"
      />
    </div>
  )
}

function Select({ label, name, options }: { label: string; name: string; options: string[] }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs text-[var(--text-2)]">{label}</label>
      <select
        name={name}
        className="h-9 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text)] focus:border-[var(--border-focus)] focus:outline-none"
      >
        <option value="">—</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  )
}

function Textarea({ label, name }: { label: string; name: string }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs text-[var(--text-2)]">{label}</label>
      <textarea
        name={name}
        rows={2}
        className="rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--text-3)] focus:border-[var(--border-focus)] focus:outline-none resize-none"
      />
    </div>
  )
}
