import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { Logo } from '@/components/common/Logo'

const NAV_LINKS = [
  { label: 'Why IssueX', href: '#why-issuex' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Explore', href: '#preview' },
]

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-[#262626]/80 bg-black/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo to="/" />

        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[13px] text-[#A1A1A1] transition-colors hover:text-[#F5F5F5]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center rounded-[6px] border border-[#262626] bg-[#0B0B0B] px-3.5 py-1.5 text-[13px] font-medium text-[#F5F5F5] transition-colors hover:border-[#404040] hover:bg-[#171717]"
          >
            Open Dashboard
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-[6px] border border-[#262626] bg-[#0B0B0B] p-2 text-[#A1A1A1] hover:text-[#F5F5F5] md:hidden"
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#262626] bg-[#080808] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-[6px] px-2 py-1.5 text-sm text-[#A1A1A1] transition-colors hover:bg-[#171717] hover:text-[#F5F5F5]"
              >
                {item.label}
              </a>
            ))}
            <Link
              to="/dashboard"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center rounded-[6px] bg-[#F5F5F5] px-3.5 py-2 text-sm font-medium text-black transition-colors hover:bg-white"
            >
              Open Dashboard
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}
