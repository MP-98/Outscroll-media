'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import ThemeToggle from './ThemeToggle'

const links = [
  { href: '/influencers', label: 'Influencer Vault' },
  { href: '/', label: 'Managed Creators' },
]

export default function Nav() {
  const pathname = usePathname()
  return (
    <nav className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)] px-6">
      <div className="mx-auto flex max-w-[1400px] items-center gap-1 h-12">
        <span className="mr-5 text-sm font-semibold text-[var(--text)]">Creator DB</span>
        {links.map((link) => {
          const active = pathname === link.href
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                active
                  ? 'bg-[var(--bg-input)] text-[var(--text)] font-medium'
                  : 'text-[var(--text-2)] hover:text-[var(--text)]'
              }`}
            >
              {link.label}
            </Link>
          )
        })}
        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </div>
    </nav>
  )
}
