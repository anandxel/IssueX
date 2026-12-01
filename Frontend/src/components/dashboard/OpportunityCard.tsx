import { Link } from 'react-router-dom'
import { GitBranch, MessageSquare } from 'lucide-react'
import { DifficultyTag, StatusBadge } from '@/components/common/StatusBadge'
import type { OpportunityRecord } from '@/types'

interface OpportunityCardProps {
  opportunity: OpportunityRecord
}

export function OpportunityCard({ opportunity }: OpportunityCardProps) {
  const evidence = opportunity.problem_evidence ?? []
  const platforms = Array.from(
    new Set(
      evidence
        .map((e) => e.external_posts?.source_platform)
        .filter((p): p is string => Boolean(p)),
    ),
  )

  return (
    <Link
      to={`/dashboard/opportunities/${opportunity.id}`}
      className="group block min-w-0 rounded-[8px] border border-[#2E2E2E] bg-[#0B0B0B] p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] transition-colors hover:border-[#525252] hover:bg-[#111111]/80"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {opportunity.repositories?.full_name && (
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#A1A1A1]">
                <GitBranch className="h-3 w-3 text-[#737373]" aria-hidden="true" />
                {opportunity.repositories.full_name}
              </span>
            )}
            <span className="rounded border border-[#262626] bg-[#111111] px-1.5 py-0.5 font-mono text-[10px] uppercase text-[#737373]">
              {opportunity.category.replace('_', ' ')}
            </span>
          </div>

          <h3 className="text-[15px] font-medium text-[#F5F5F5] group-hover:text-white">
            {opportunity.title}
          </h3>

          <p className="line-clamp-2 text-[13px] leading-relaxed text-[#A1A1A1]">
            {opportunity.description}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1 font-mono text-[11px] text-[#737373]">
            <span className="rounded border border-[#2E2E2E] bg-[#111111] px-2 py-0.5 text-white">
              Score {opportunity.relevance_score}/100
            </span>
            <span className="inline-flex items-center gap-1 text-[#A1A1A1]">
              <MessageSquare className="h-3 w-3 text-[#737373]" aria-hidden="true" />
              {evidence.length} {evidence.length === 1 ? 'discussion' : 'discussions'}
            </span>
            {platforms.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  {platforms.length} {platforms.length === 1 ? 'platform' : 'platforms'} ({platforms.join(', ')})
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>{opportunity.evidence_strength} evidence</span>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
          <StatusBadge status={opportunity.status} />
          <div className="flex items-center gap-2">
            <DifficultyTag difficulty={opportunity.difficulty} />
            <span className="inline-flex items-center font-mono text-[11px] text-[#737373] group-hover:text-[#F5F5F5]">
              Details
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}
