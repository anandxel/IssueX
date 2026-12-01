import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { AlertCircle, ExternalLink, Search } from 'lucide-react'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { OpportunityCard } from '@/components/dashboard/OpportunityCard'
import { EmptyState } from '@/components/common/EmptyState'
import { CardListSkeleton, InlinePulseLoader } from '@/components/common/LoadingState'
import { api } from '@/services/api'

const TECH_STACKS = [
  'TypeScript',
  'JavaScript',
  'Python',
  'Go',
  'Rust',
  'React',
  'Docker / Self-hosted',
  'AI / LLM',
] as const

export function DiscoverPage() {
  const navigate = useNavigate()
  const [selectedStacks, setSelectedStacks] = useState<string[]>([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [category, setCategory] = useState('all')
  const [difficulty, setDifficulty] = useState('all')
  const [sort, setSort] = useState('relevance')

  const toggleStack = (stack: string) => {
    setSelectedStacks((prev) =>
      prev.includes(stack) ? prev.filter((s) => s !== stack) : [...prev, stack],
    )
  }

  const stackReposQuery = useQuery({
    queryKey: ['repositories', 'by-stack', selectedStacks],
    queryFn: () => api.getRepositoriesByStack(selectedStacks),
    retry: false,
  })

  const opportunitiesQuery = useQuery({
    queryKey: ['opportunities', 'discover', search, status, category, difficulty, sort],
    queryFn: () =>
      api.discoverOpportunities({
        search: search.trim() || undefined,
        status,
        category,
        difficulty,
        sort,
      }),
    retry: false,
  })

  const stackRepos = stackReposQuery.data?.repositories ?? []
  const opportunities = opportunitiesQuery.data?.opportunities ?? []

  return (
    <DashboardLayout
      title="Discover"
      subtitle="Explore repositories by tech stack and browse scanned opportunities"
    >
      <div className="space-y-8">
        {/* Tech Stack Repository Discovery */}
        <section
          aria-labelledby="tech-stack-discover-heading"
          className="rounded-[8px] border border-[#2E2E2E] bg-[#0B0B0B] p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] sm:p-6"
        >
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2
                id="tech-stack-discover-heading"
                className="text-[15px] font-medium text-white"
              >
                Explore repositories by your tech stack
              </h2>
              <p className="mt-1 text-[13px] text-[#A1A1A1]">
                Select the technologies you work with to find matching repositories and scan them.
              </p>
            </div>
            {selectedStacks.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedStacks([])}
                className="w-fit font-mono text-[11px] text-[#A1A1A1] hover:text-white cursor-pointer"
              >
                Clear stacks
              </button>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {TECH_STACKS.map((stack) => {
              const active = selectedStacks.includes(stack)
              return (
                <button
                  key={stack}
                  type="button"
                  onClick={() => toggleStack(stack)}
                  aria-pressed={active}
                  className={`rounded-[6px] border px-3 py-1.5 font-mono text-[12px] transition-colors cursor-pointer ${
                    active
                      ? 'border-white bg-white font-medium text-black'
                      : 'border-[#262626] bg-[#111111] text-[#A1A1A1] hover:border-[#404040] hover:text-[#F5F5F5]'
                  }`}
                >
                  {stack}
                </button>
              )
            })}
          </div>

          <div className="mt-5">
            {stackReposQuery.isLoading ? (
              <InlinePulseLoader label="Finding matching repositories..." />
            ) : stackRepos.length === 0 ? (
              <p className="text-[13px] text-[#737373]">
                No repositories matched the selected tech stack combination.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {stackRepos.map((repo) => (
                  <article
                    key={repo.full_name}
                    className="flex min-w-0 flex-col justify-between rounded-[8px] border border-[#262626] bg-[#080808] p-4 transition-colors hover:border-[#404040]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate text-[14px] font-medium text-[#F5F5F5]">
                            {repo.name}
                          </h3>
                          <p className="truncate font-mono text-[11px] text-[#737373]">
                            {repo.full_name}
                          </p>
                        </div>
                        <span className="shrink-0 rounded border border-[#262626] bg-[#111111] px-2 py-0.5 font-mono text-[10px] text-[#A1A1A1]">
                          {repo.language || 'Multi'}
                        </span>
                      </div>
                      {repo.description && (
                        <p className="mt-2 line-clamp-2 text-[12px] leading-relaxed text-[#A1A1A1]">
                          {repo.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#262626] pt-3">
                      <span className="font-mono text-[10px] text-[#737373]">
                        {repo.source === 'scanned' ? 'Previously scanned' : 'Starter catalog'}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          navigate('/dashboard/scan', {
                            state: { repositoryUrl: repo.github_url },
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#F5F5F5] px-2.5 py-1.5 text-[12px] font-medium text-black transition-colors hover:bg-white cursor-pointer"
                      >
                        <span>Scan repository</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Discovered Opportunities Filter & List */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-medium text-[#F5F5F5]">
              Discovered opportunities
            </h2>
            <span className="font-mono text-[11px] text-[#737373]">
              {opportunities.length} {opportunities.length === 1 ? 'result' : 'results'}
            </span>
          </div>

          <div className="rounded-[8px] border border-[#2E2E2E] bg-[#0B0B0B] p-4 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="relative min-w-0 flex-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737373]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search discovered problems..."
                  aria-label="Search discovered problems"
                  className="w-full rounded-[6px] border border-[#262626] bg-[#080808] py-2 pl-9 pr-3 text-[13px] text-[#F5F5F5] placeholder:text-[#737373] focus:border-[#525252] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Filter by status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="rounded-[6px] border border-[#262626] bg-[#080808] px-2.5 py-2 text-[12px] text-[#F5F5F5]"
                >
                  <option value="all">All statuses</option>
                  <option value="Potentially untracked">Potentially untracked</option>
                  <option value="Needs verification">Needs verification</option>
                  <option value="Already tracked">Already tracked</option>
                </select>

                <select
                  aria-label="Filter by category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="rounded-[6px] border border-[#262626] bg-[#080808] px-2.5 py-2 text-[12px] text-[#F5F5F5]"
                >
                  <option value="all">All categories</option>
                  <option value="bug">Bugs</option>
                  <option value="documentation">Documentation</option>
                  <option value="feature_request">Feature requests</option>
                  <option value="performance">Performance</option>
                  <option value="installation">Installation</option>
                </select>

                <select
                  aria-label="Filter by difficulty"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="rounded-[6px] border border-[#262626] bg-[#080808] px-2.5 py-2 text-[12px] text-[#F5F5F5]"
                >
                  <option value="all">All difficulties</option>
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Advanced">Advanced</option>
                </select>

                <select
                  aria-label="Sort opportunities"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="rounded-[6px] border border-[#262626] bg-[#080808] px-2.5 py-2 text-[12px] text-[#F5F5F5]"
                >
                  <option value="relevance">Relevance</option>
                  <option value="newest">Newest</option>
                  <option value="confidence">Confidence</option>
                </select>
              </div>
            </div>
          </div>

          {opportunitiesQuery.error ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[8px] border border-amber-500/30 bg-amber-500/5 p-4 text-[13px] text-amber-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
              <span>
                {opportunitiesQuery.error instanceof Error
                  ? opportunitiesQuery.error.message
                  : 'Unable to load opportunities from backend.'}
              </span>
            </div>
          ) : opportunitiesQuery.isLoading ? (
            <CardListSkeleton count={4} label="Loading discovered opportunities..." />
          ) : opportunities.length === 0 ? (
            <EmptyState
              title="No opportunities discovered yet"
              description="Run a repository scan to discover external developer discussions and surface potential open-source contributions."
              actionLabel="Scan a repository"
              actionTo="/dashboard/scan"
            />
          ) : (
            <div className="space-y-3">
              {opportunities.map((opp) => (
                <OpportunityCard key={opp.id} opportunity={opp} />
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  )
}
