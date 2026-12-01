import { useEffect, useState } from 'react'
import type { DashboardSummary } from '@/types'

interface StatsGridProps {
  summary: DashboardSummary
  isLoading?: boolean
}

function AnimatedCounter({ target }: { target: number }) {
  const [displayValue, setDisplayValue] = useState(0)

  useEffect(() => {
    if (target <= 0) {
      setDisplayValue(0)
      return
    }

    let rafId = 0
    const durationMs = 650
    const startTime = performance.now()
    const startValue = 0

    const tick = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(1, elapsed / durationMs)
      // Cubic ease-out for a smooth finish
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplayValue(Math.round(startValue + (target - startValue) * eased))

      if (progress < 1) {
        rafId = requestAnimationFrame(tick)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [target])

  return <>{displayValue}</>
}

export function StatsGrid({ summary, isLoading }: StatsGridProps) {
  const items = [
    {
      id: 'repos',
      label: 'Repositories explored',
      value: isLoading ? 0 : summary.repositoriesExplored,
    },
    {
      id: 'opps',
      label: 'Potential opportunities',
      value: isLoading ? 0 : summary.potentialOpportunities,
    },
    {
      id: 'discussions',
      label: 'External discussions',
      value: isLoading ? 0 : summary.externalDiscussions,
    },
    {
      id: 'verified',
      label: 'Problems verified',
      value: isLoading ? 0 : summary.problemsVerified,
    },
  ]

  return (
    <section aria-labelledby="overview-stats-heading">
      <div className="mb-3 flex items-center justify-between">
        <h2
          id="overview-stats-heading"
          className="text-[13px] font-medium text-[#A1A1A1]"
        >
          Workspace summary
        </h2>
        <span className="font-mono text-[11px] text-[#737373]">
          Live database counts
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {items.map((stat) => (
          <div
            key={stat.id}
            className="min-w-0 rounded-[8px] border border-[#2E2E2E] bg-[#0B0B0B] p-4 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] transition-colors hover:border-[#404040]"
          >
            <p className="truncate text-[12px] text-[#A1A1A1]">{stat.label}</p>
            <p className="mt-2 font-mono text-2xl font-medium tracking-tight text-white">
              <AnimatedCounter target={stat.value} />
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}
