'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import AddInfluencerModal from './AddInfluencerModal'

export default function AddInfluencerButton() {
  const [open, setOpen] = useState(false)
  return (
    <>
      {open && <AddInfluencerModal onClose={() => setOpen(false)} />}
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-[var(--accent-text)] transition-opacity hover:opacity-90"
      >
        <Plus size={15} />
        Add Influencer
      </button>
    </>
  )
}
