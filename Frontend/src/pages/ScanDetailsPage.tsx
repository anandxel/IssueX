import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { InlinePulseLoader } from '@/components/common/LoadingState'
import { OpportunityCard } from '@/components/dashboard/OpportunityCard'
import { TopGitHubIssuesPanel } from '@/components/dashboard/TopGitHubIssuesPanel'
import { EmptyState } from '@/components/common/EmptyState'
import { api } from '@/services/api'

export function ScanDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState<'external' | 'github'>('external')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [sortBy, setSortBy] = useState<string>('relevance')

  const cancelMutation = useMutation({
    mutationFn: () => api.cancelScan(id!),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['scan', id] })
      void queryClient.invalidateQueries({ queryKey: ['dashboard', 'recent-scans'] })
    },
  })

  const scanQuery = useQuery({
    queryKey: ['scan', id],
    queryFn: () => api.getScan(id!),
    enabled: Boolean(id),
    refetchInterval: (query) => {
      const status = query.state.data?.scan?.status
      if (status === 'queued' || status === 'running') return 2500
      return false
    },
  })

  const scan = scanQuery.data?.scan
  const isFinished =
    scan?.status === 'completed' ||
    scan?.status === 'partially_completed' ||
    scan?.status === 'failed'
  const hasUsableResults =
    scan?.status === 'completed' || scan?.status === 'partially_completed'

  const resultsQuery = useQuery({
    queryKey: ['scan', id, 'results'],
    queryFn: () => api.getScanResults(id!),
    enabled: Boolean(id) && Boolean(isFinished),
  })

  const filteredOpportunities = useMemo(() => {
    const raw = resultsQuery.data?.opportunities ?? []
    const filtered = raw.filter((opp) => {
      if (statusFilter !== 'all' && opp.status !== statusFilter) return false
      if (categoryFilter !== 'all' && opp.category !== categoryFilter) return false
      return true
    })

    return [...filtered].sort((a, b) => {
      if (sortBy === 'discussions') {
        return (b.problem_evidence?.length ?? 0) - (a.problem_evidence?.length ?? 0)
      }
      if (sortBy === 'newest') {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      }
      if (sortBy === 'evidence') {
        const rank = { Strong: 3, Moderate: 2, Low: 1 }
        return (rank[b.evidence_strength] ?? 0) - (rank[a.evidence_strength] ?? 0)
      }
      return b.relevance_score - a.relevance_score
    })
  }, [resultsQuery.data?.opportunities, statusFilter, categoryFilter, sortBy])

  const untrackedCount = (resultsQuery.data?.opportunities ?? []).filter(
    (o) => o.status === 'Potentially untracked',
  ).length

  return (
    <DashboardLayout
      title={scan?.repositories?.full_name ?? 'Repository Scan'}
      subtitle="Live scan pipeline progress and discovered contribution opportunities"
    >
      <div className="space-y-6">
        <Link
          to="/dashboard/scan"
          className="inline-flex items-center font-mono text-[12px] text-[#A1A1A1] hover:text-[#F5F5F5]"
        >
          <span>New repository scan</span>
        </Link>

        {scanQuery.error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-[8px] border border-red-500/30 bg-red-500/5 p-4 text-[13px] text-red-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
            <span>
              {scanQuery.error instanceof Error
                ? scanQuery.error.message
                : 'Failed to load scan details.'}
            </span>
          </div>
        )}

        {scan && (
          <section className="rounded-[8px] border border-[#262626] bg-[#0B0B0B] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {(scan.status === 'queued' || scan.status === 'running') && (
                  <InlinePulseLoader label={scan.current_stage} />
                )}
                {scan.status === 'completed' && (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    <span className="text-[14px] font-medium text-[#F5F5F5]">
                      {scan.current_stage}
                    </span>
                  </>
                )}
                {scan.status === 'partially_completed' && (
                  <>
                    <AlertTriangle className="h-4 w-4 text-amber-400" aria-hidden="true" />
                    <span className="text-[14px] font-medium text-[#F5F5F5]">
                      {scan.current_stage}
                    </span>
                  </>
                )}
                {scan.status === 'failed' && (
                  <>
                    <AlertCircle className="h-4 w-4 text-red-400" aria-hidden="true" />
                    <span className="text-[14px] font-medium text-[#F5F5F5]">
                      {scan.current_stage}
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2">
                {(scan.status === 'queued' || scan.status === 'running') && (
                  <button
                    type="button"
                    disabled={cancelMutation.isPending}
                    onClick={() => cancelMutation.mutate()}
                    className="rounded-[6px] border border-red-500/40 bg-red-500/10 px-3 py-1 font-mono text-[11px] text-red-300 transition-colors hover:bg-red-500/20 disabled:opacity-50 cursor-pointer"
                  >
                    {cancelMutation.isPending ? 'Cancelling...' : 'Cancel Scan'}
                  </button>
                )}
                <span className="rounded-[6px] border border-[#262626] bg-[#111111] px-2.5 py-0.5 font-mono text-[11px] uppercase text-[#A1A1A1]">
                  {scan.status.replace('_', ' ')}
                </span>
              </div>
            </div>

            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#171717]">
              <div
                className="h-full bg-[#F5F5F5] transition-all duration-500"
                style={{ width: `${scan.progress}%` }}
              />
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div>
                <dt className="font-mono text-xs text-[#737373]">URLs discovered</dt>
                <dd className="mt-1 font-mono text-xl text-[#F5F5F5]">
                  {scan.total_search_results}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-xs text-[#737373]">Extracted discussions</dt>
                <dd className="mt-1 font-mono text-xl text-[#F5F5F5]">
                  {scan.extracted_discussions}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-xs text-[#737373]">Problems identified</dt>
                <dd className="mt-1 font-mono text-xl text-[#F5F5F5]">
                  {scan.problems_found}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-xs text-[#737373]">GitHub matches</dt>
                <dd className="mt-1 font-mono text-xl text-[#F5F5F5]">
                  {scan.github_matches_found}
                </dd>
              </div>
            </dl>

            {scan.error_message && (
              <p className="mt-4 rounded-[6px] border border-red-500/30 bg-red-500/5 p-3 text-[13px] text-red-300">
                {scan.error_message}
              </p>
            )}

            {Array.isArray(scan.warnings) && scan.warnings.length > 0 && (
              <details className="mt-4 rounded-[6px] border border-[#262626] bg-[#111111] p-3 text-[12px] text-[#A1A1A1]">
                <summary className="cursor-pointer font-mono text-[11px] text-amber-300">
                  {scan.warnings.length} partial source warning(s)
                </summary>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-[#737373]">
                  {scan.warnings.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </details>
            )}
          </section>
        )}

        {hasUsableResults && resultsQuery.data && (
          <section className="space-y-4">
            {scan?.repositories && (
              <div className="flex flex-wrap items-center gap-2 border-b border-[#262626] pb-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('external')}
                  className={`rounded-[6px] border px-3 py-1.5 font-mono text-[12px] transition-colors cursor-pointer ${
                    activeTab === 'external'
                      ? 'border-white bg-white font-medium text-black'
                      : 'border-[#262626] bg-[#0B0B0B] text-[#A1A1A1] hover:border-[#404040] hover:text-white'
                  }`}
                >
                  External Opportunities
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('github')}
                  className={`rounded-[6px] border px-3 py-1.5 font-mono text-[12px] transition-colors cursor-pointer ${
                    activeTab === 'github'
                      ? 'border-white bg-white font-medium text-black'
                      : 'border-[#262626] bg-[#0B0B0B] text-[#A1A1A1] hover:border-[#404040] hover:text-white'
                  }`}
                >
                  Top GitHub Issues
                </button>
              </div>
            )}

            {activeTab === 'github' && scan?.repositories ? (
              <TopGitHubIssuesPanel
                owner={scan.repositories.owner}
                repo={scan.repositories.name}
              />
            ) : (
              <>
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-[15px] font-medium text-[#F5F5F5]">
                  Discovered opportunities ({filteredOpportunities.length})
                </h2>
                <p className="font-mono text-[11px] text-[#737373]">
                  {untrackedCount} potentially untracked · {scan?.github_matches_found ?? 0} GitHub match(es)
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Filter by status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-[6px] border border-[#262626] bg-[#0B0B0B] px-2.5 py-1.5 text-[12px] text-[#F5F5F5]"
                >
                  <option value="all">All statuses</option>
                  <option value="Potentially untracked">Potentially untracked</option>
                  <option value="Needs verification">Needs verification</option>
                  <option value="Already tracked">Already tracked</option>
                </select>

                <select
                  aria-label="Filter by category"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="rounded-[6px] border border-[#262626] bg-[#0B0B0B] px-2.5 py-1.5 text-[12px] text-[#F5F5F5]"
                >
                  <option value="all">All categories</option>
                  <option value="bug">Bugs</option>
                  <option value="documentation">Documentation</option>
                  <option value="feature_request">Feature requests</option>
                  <option value="performance">Performance</option>
                  <option value="installation">Installation / Config</option>
                </select>

                <select
                  aria-label="Sort opportunities"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-[6px] border border-[#262626] bg-[#0B0B0B] px-2.5 py-1.5 text-[12px] text-[#F5F5F5]"
                >
                  <option value="relevance">Sort: Relevance</option>
                  <option value="evidence">Sort: Evidence strength</option>
                  <option value="discussions">Sort: Supporting discussions</option>
                  <option value="newest">Sort: Newest</option>
                </select>
              </div>
            </div>

            {filteredOpportunities.length === 0 ? (
              <EmptyState
                title="No opportunities match these filters"
                description="Try clearing your filters or scanning another repository."
              />
            ) : (
              <div className="space-y-3">
                {filteredOpportunities.map((opp) => (
                  <OpportunityCard key={opp.id} opportunity={opp} />
                ))}
              </div>
            )}
              </>
            )}
          </section>
        )}
      </div>
    </DashboardLayout>
  )
}
