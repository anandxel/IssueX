import { Link } from 'react-router-dom'
import { Logo } from '@/components/common/Logo'

export function Footer() {
  return (
    <footer className="bg-black py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-start">
          <div className="max-w-sm">
            <Logo to="/" size="sm" />
            <p className="mt-3 text-[13px] leading-relaxed text-[#737373]">
              Discover real problems developers are discussing outside GitHub,
              verify whether maintainers have already tracked them, and turn
              overlooked problems into meaningful open-source contributions.
            </p>
          </div>

          <div className="flex items-center gap-6 text-[13px] text-[#A1A1A1]">
            <a href="#how-it-works" className="transition-colors hover:text-[#F5F5F5]">
              How it works
            </a>
            <Link to="/dashboard" className="transition-colors hover:text-[#F5F5F5]">
              Dashboard
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-[#262626] pt-6 text-[12px] text-[#737373] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} IssueX. All rights reserved.</p>
          <p className="font-mono text-[11px]">Built for open-source contributors.</p>
        </div>
      </div>
    </footer>
  )
}
