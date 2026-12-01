import { Link } from 'react-router-dom'
import { Menu, User } from 'lucide-react'

interface DashboardHeaderProps {
  title: string
  subtitle: string
  onOpenMobileSidebar: () => void
}

export function DashboardHeader({
  title,
  subtitle,
  onOpenMobileSidebar,
}: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#262626] bg-black/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="inline-flex shrink-0 items-center justify-center rounded-[6px] border border-[#262626] bg-[#0B0B0B] p-1.5 text-[#A1A1A1] hover:text-[#F5F5F5] lg:hidden"
          aria-label="Open navigation sidebar"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-base font-medium text-[#F5F5F5]">{title}</h1>
          <p className="hidden truncate text-xs text-[#737373] sm:block">
            {subtitle}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <Link
          to="/"
          className="inline-flex items-center rounded-[6px] border border-[#262626] bg-[#0B0B0B] px-3 py-1.5 text-xs text-[#A1A1A1] transition-colors hover:border-[#404040] hover:bg-[#171717] hover:text-[#F5F5F5]"
        >
          <span>Home</span>
        </Link>

        <div
          className="inline-flex items-center gap-2 rounded-[6px] border border-[#262626] bg-[#0B0B0B] px-2.5 py-1.5 text-xs text-[#A1A1A1]"
          title="Anonymous workspace session"
        >
          <User className="h-3.5 w-3.5 text-[#737373]" aria-hidden="true" />
          <span className="hidden sm:inline">Guest session</span>
        </div>
      </div>
    </header>
  )
}
