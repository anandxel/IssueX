import { NavLink } from 'react-router-dom'
import {
  LayoutGrid,
  Compass,
  ScanSearch,
  Bookmark,
  X,
} from 'lucide-react'
import { Logo } from '@/components/common/Logo'

interface SidebarProps {
  mobileOpen: boolean
  onCloseMobile: () => void
}

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutGrid, end: true },
  { to: '/dashboard/scan', label: 'Scan Repo', icon: ScanSearch, end: false },
  { to: '/dashboard/discover', label: 'Discover', icon: Compass, end: false },
  { to: '/dashboard/saved', label: 'Saved', icon: Bookmark, end: false },
]

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const navContent = (
    <div className="flex h-full flex-col bg-[#080808] p-4">
      <div className="flex items-center justify-between px-2 pb-6 pt-1">
        <Logo to="/" size="sm" />
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-[6px] p-1 text-[#A1A1A1] hover:bg-[#171717] hover:text-[#F5F5F5] lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="space-y-1" aria-label="Dashboard navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-[6px] px-3 py-2 text-sm transition-colors ${
                  isActive
                    ? 'border border-[#262626] bg-[#111111] font-medium text-[#F5F5F5]'
                    : 'border border-transparent text-[#A1A1A1] hover:bg-[#171717] hover:text-[#F5F5F5]'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          )
        })}
      </nav>
    </div>
  )

  return (
    <>
      <aside className="hidden w-60 shrink-0 border-r border-[#262626] lg:block lg:h-full">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-64 max-w-[80vw] border-r border-[#262626]">
            {navContent}
          </div>
        </div>
      )}
    </>
  )
}
