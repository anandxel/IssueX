import { useQuery } from '@tanstack/react-query'
import { AlertCircle, ExternalLink, MessageSquare } from 'lucide-react'
import { CardListSkeleton } from '@/components/common/LoadingState'
import { EmptyState } from '@/components/common/EmptyState'
import { api } from '@/services/api'

interface TopGitHubIssuesPanelProps {
  owner: string
  repo: string
}

export function TopGitHubIssuesPanel({ owner, repo }: TopGitHubIssuesPanelProps) {
  const issuesQuery = useQuery({
    queryKey: ['repositories', owner, repo, 'top-issues'],
    queryFn: () => api.getTopGitHubIssues(owner, repo),
    retry: false,
  })

  if (issuesQuery.isLoading) {
    return (
      <CardListSkeleton
        count={4}
        label={`Fetching top open GitHub issues for ${owner}/${repo}...`}
      />
    )
  }

  if (issuesQuery.error) {
    return (
      <div
        role="alert"
        className="flex items-start gap-2.5 rounded-[8px] border border-red-500/30 bg-red-500/5 p-4 text-[13px] text-red-300"
      >
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
        <span>
          {issuesQuery.error instanceof Error
            ? issuesQuery.error.message
            : 'Unable to fetch GitHub issues.'}
        </span>
      </div>
    )
  }

  const issues = issuesQuery.data?.issues ?? []

  if (issues.length === 0) {
    return (
      <EmptyState
        title="No open GitHub issues found"
        description={`No open non-PR issues were returned for ${owner}/${repo}.`}
      />
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[14px] font-medium text-white">
          Top open GitHub issues ({issues.length})
        </h3>
        <span className="font-mono text-[11px] text-[#737373]">
          Ranked by contributor labels, activity &amp; clarity
        </span>
      </div>

      {issues.map((issue) => (
        <article
          key={issue.number}
          className="rounded-[8px] border border-[#2E2E2E] bg-[#0B0B0B] p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] transition-colors hover:border-[#404040]"
        >
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                <span className="text-[#737373]">#{issue.number}</span>
                <span className="rounded border border-[#2E2E2E] bg-[#111111] px-2 py-0.5 text-white">
                  {issue.highlightReason}
                </span>
              </div>

              <h4 className="text-[15px] font-medium text-[#F5F5F5]">
                {issue.title}
              </h4>

              {issue.body && (
                <p className="line-clamp-2 text-[13px] leading-relaxed text-[#A1A1A1]">
                  {issue.body}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {issue.labels.slice(0, 4).map((label) => (
                  <span
                    key={label}
                    className="rounded border border-[#262626] bg-[#111111] px-2 py-0.5 font-mono text-[10px] text-[#A1A1A1]"
                  >
                    {label}
                  </span>
                ))}
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#737373]">
                  <MessageSquare className="h-3 w-3" aria-hidden="true" />
                  {issue.comments}
                </span>
              </div>
            </div>

            <a
              href={issue.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-[6px] border border-[#262626] bg-[#111111] px-3 py-1.5 text-[12px] text-[#F5F5F5] transition-colors hover:border-[#404040] hover:bg-[#171717]"
            >
              <span>Open on GitHub</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </article>
      ))}
    </div>
  )
}
