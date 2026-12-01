import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { RecentScanItem } from '@/types'

interface RecentActivityTableProps {
  scans: RecentScanItem[]
  isLoading?: boolean
}

const PAGE_SIZE = 10

function formatScanDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

export function RecentActivityTable({
  scans,
  isLoading,
}: RecentActivityTableProps) {
  const [page, setPage] = useState(1)
  const totalPages = Math.max(1, Math.ceil(scans.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const startIdx = (safePage - 1) * PAGE_SIZE
  const visibleScans = scans.slice(startIdx, startIdx + PAGE_SIZE)

  return (
    <section aria-labelledby="recent-activity-heading" className="min-w-0">
      <div className="mb-3 flex items-center justify-between">
        <h2
          id="recent-activity-heading"
          className="text-[13px] font-medium text-[#A1A1A1]"
        >
          Recent repository scans
        </h2>
        <span className="font-mono text-[11px] text-[#737373]">
          {scans.length} {scans.length === 1 ? 'scan' : 'scans'}
        </span>
      </div>

      {isLoading ? (
        <div className="rounded-[8px] border border-[#262626] bg-[#0B0B0B] p-6 text-[13px] text-[#737373]">
          Loading recent scans...
        </div>
      ) : scans.length === 0 ? (
        <div className="rounded-[8px] border border-[#262626] bg-[#0B0B0B] p-6 text-center">
          <p className="text-[13px] text-[#A1A1A1]">
            No repository scans yet. Start by entering a public GitHub repository.
          </p>
        </div>
      ) : (
        <div className="w-full overflow-hidden rounded-[8px] border border-[#262626] bg-[#0B0B0B]">
          <div className="max-h-[420px] w-full overflow-auto">
            <table className="w-full min-w-[580px] border-collapse text-left">
              <thead className="sticky top-0 z-10 bg-[#080808]">
                <tr className="border-b border-[#262626] font-mono text-[11px] uppercase tracking-wider text-[#737373]">
                  <th scope="col" className="px-4 py-3 font-normal">
                    Repository
                  </th>
                  <th scope="col" className="px-4 py-3 font-normal">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 font-normal">
                    Problems
                  </th>
                  <th scope="col" className="px-4 py-3 font-normal">
                    Started
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-normal">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#262626] text-[13px]">
                {visibleScans.map((scan) => (
                  <tr
                    key={scan.id}
                    className="transition-colors hover:bg-[#171717]/60"
                  >
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-[#F5F5F5]">
                        {scan.repositories?.name ?? 'Repository'}
                      </div>
                      <div className="font-mono text-[11px] text-[#737373]">
                        {scan.repositories?.full_name ?? '—'}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center rounded-[6px] border border-[#262626] bg-[#111111] px-2 py-0.5 font-mono text-[11px] text-[#A1A1A1]">
                        {scan.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[12px] text-[#A1A1A1]">
                      {scan.problems_found}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[12px] text-[#737373]">
                      {formatScanDate(scan.created_at)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Link
                        to={`/dashboard/scan/${scan.id}`}
                        className="inline-flex items-center font-mono text-[11px] text-[#F5F5F5] hover:underline"
                      >
                        <span>View</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-[#262626] bg-[#080808] px-4 py-2.5">
              <span className="font-mono text-[11px] text-[#737373]">
                Showing {startIdx + 1}–{Math.min(startIdx + PAGE_SIZE, scans.length)} of{' '}
                {scans.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-[6px] border border-[#262626] bg-[#0B0B0B] px-2.5 py-1 font-mono text-[11px] text-[#A1A1A1] hover:border-[#404040] hover:text-[#F5F5F5] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="h-3 w-3" aria-hidden="true" />
                  <span>Prev</span>
                </button>
                <span className="font-mono text-[11px] text-[#A1A1A1]">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-[6px] border border-[#262626] bg-[#0B0B0B] px-2.5 py-1 font-mono text-[11px] text-[#A1A1A1] hover:border-[#404040] hover:text-[#F5F5F5] disabled:opacity-40 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
