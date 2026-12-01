import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  AlertCircle,
  Bookmark,
  Check,
  Copy,
  ExternalLink,
  GitBranch,
  Sparkles,
} from 'lucide-react'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { DifficultyTag, StatusBadge } from '@/components/common/StatusBadge'
import {
  InlinePulseLoader,
  OpportunityDetailSkeleton,
} from '@/components/common/LoadingState'
import { api } from '@/services/api'

export function OpportunityDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()

  const [draftText, setDraftText] = useState('')
  const [planText, setPlanText] = useState('')
  const [copiedTarget, setCopiedTarget] = useState<'draft' | 'plan' | null>(null)

  const oppQuery = useQuery({
    queryKey: ['opportunity', id],
    queryFn: () => api.getOpportunity(id!),
    enabled: Boolean(id),
  })

  const savedQuery = useQuery({
    queryKey: ['saved'],
    queryFn: () => api.getSavedOpportunities(),
    retry: false,
  })

  const isSaved = (savedQuery.data?.saved ?? []).some(
    (item) => item.problem_id === id,
  )

  const toggleSaveMutation = useMutation({
    mutationFn: async () => {
      if (isSaved) {
        await api.removeSavedOpportunity(id!)
      } else {
        await api.saveOpportunity(id!)
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['saved'] })
    },
  })

  const draftMutation = useMutation({
    mutationFn: () => api.generateIssueDraft(id!),
    onSuccess: (data) => setDraftText(data.draft),
  })

  const planMutation = useMutation({
    mutationFn: () => api.generateContributionPlan(id!),
    onSuccess: (data) => setPlanText(data.plan),
  })

  const copyToClipboard = async (text: string, target: 'draft' | 'plan') => {
    await navigator.clipboard.writeText(text)
    setCopiedTarget(target)
    window.setTimeout(() => setCopiedTarget(null), 2000)
  }

  const opp = oppQuery.data?.opportunity

  return (
    <DashboardLayout
      title={opp?.title ?? 'Opportunity Details'}
      subtitle={opp?.repositories?.full_name ?? 'External evidence & GitHub verification'}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/dashboard/discover"
            className="inline-flex items-center font-mono text-[12px] text-[#A1A1A1] hover:text-[#F5F5F5]"
          >
            <span>Back to Discover</span>
          </Link>

          {opp && (
            <button
              type="button"
              disabled={toggleSaveMutation.isPending}
              onClick={() => toggleSaveMutation.mutate()}
              className={`inline-flex items-center gap-2 rounded-[6px] border px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                isSaved
                  ? 'border-[#F5F5F5] bg-[#F5F5F5] text-black'
                  : 'border-[#262626] bg-[#0B0B0B] text-[#F5F5F5] hover:border-[#404040] hover:bg-[#171717]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isSaved ? 'Saved' : 'Save Opportunity'}</span>
            </button>
          )}
        </div>

        {oppQuery.isLoading && <OpportunityDetailSkeleton />}

        {oppQuery.error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-[8px] border border-red-500/30 bg-red-500/5 p-4 text-[13px] text-red-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
            <span>
              {oppQuery.error instanceof Error
                ? oppQuery.error.message
                : 'Failed to load opportunity.'}
            </span>
          </div>
        )}

        {opp && (
          <>
            {/* 1. Problem overview */}
            <section className="rounded-[8px] border border-[#262626] bg-[#0B0B0B] p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <StatusBadge status={opp.status} />
                <DifficultyTag difficulty={opp.difficulty} />
                <span className="rounded-[6px] border border-[#262626] bg-[#111111] px-2 py-0.5 font-mono text-[11px] uppercase text-[#A1A1A1]">
                  {opp.category.replace('_', ' ')}
                </span>
                {opp.repositories?.full_name && (
                  <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-[#A1A1A1]">
                    <GitBranch className="h-3.5 w-3.5 text-[#737373]" aria-hidden="true" />
                    {opp.repositories.full_name}
                  </span>
                )}
              </div>

              <h2 className="mt-4 font-serif text-2xl font-normal text-[#F5F5F5] sm:text-3xl">
                {opp.title}
              </h2>
              <p className="mt-3 text-[14px] leading-relaxed text-[#A1A1A1]">
                {opp.description}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-[6px] border border-[#262626] bg-[#111111] p-3">
                  <p className="font-mono text-[11px] text-[#737373]">Opportunity Score</p>
                  <p className="mt-1 font-mono text-lg font-medium text-white">
                    {opp.relevance_score}/100
                  </p>
                </div>
                <div className="rounded-[6px] border border-[#262626] bg-[#111111] p-3">
                  <p className="font-mono text-[11px] text-[#737373]">Evidence Strength</p>
                  <p className="mt-1 font-mono text-lg font-medium text-[#F5F5F5]">
                    {opp.evidence_strength}
                  </p>
                </div>
                <div className="rounded-[6px] border border-[#262626] bg-[#111111] p-3">
                  <p className="font-mono text-[11px] text-[#737373]">Discussions</p>
                  <p className="mt-1 font-mono text-lg font-medium text-[#F5F5F5]">
                    {opp.problem_evidence?.length ?? 0}
                  </p>
                </div>
                <div className="rounded-[6px] border border-[#262626] bg-[#111111] p-3">
                  <p className="font-mono text-[11px] text-[#737373]">Platforms</p>
                  <p className="mt-1 font-mono text-lg font-medium text-[#F5F5F5]">
                    {
                      new Set(
                        (opp.problem_evidence ?? [])
                          .map((e) => e.external_posts?.source_platform)
                          .filter(Boolean),
                      ).size
                    }
                  </p>
                </div>
              </div>

              {opp.score_explanation && (
                <p className="mt-4 rounded-[6px] border border-[#262626] bg-[#111111] px-3 py-2 font-mono text-[11px] text-[#A1A1A1]">
                  Score breakdown: {opp.score_explanation}
                </p>
              )}
            </section>

            {/* 2. External evidence */}
            <section className="space-y-3">
              <h3 className="text-[14px] font-medium text-[#F5F5F5]">
                External evidence ({opp.problem_evidence?.length ?? 0})
              </h3>
              {(opp.problem_evidence ?? []).length === 0 ? (
                <div className="rounded-[8px] border border-[#262626] bg-[#0B0B0B] p-5 text-[13px] text-[#737373]">
                  No external discussion records linked.
                </div>
              ) : (
                <div className="space-y-3">
                  {(opp.problem_evidence ?? []).map((ev) => {
                    const post = ev.external_posts
                    return (
                      <article
                        key={ev.id}
                        className="rounded-[8px] border border-[#262626] bg-[#0B0B0B] p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#737373]">
                              <span className="text-[#F5F5F5]">
                                {post?.source_platform ?? 'Web'}
                              </span>
                              {post?.published_at && (
                                <>
                                  <span>·</span>
                                  <span>{post.published_at}</span>
                                </>
                              )}
                              <span>·</span>
                              <span>Extraction: {post?.extraction_status ?? 'unknown'}</span>
                            </div>
                            <h4 className="mt-1.5 text-[14px] font-medium text-[#F5F5F5]">
                              {post?.title ?? 'External discussion'}
                            </h4>
                          </div>

                          {post?.url && (
                            <a
                              href={post.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex shrink-0 items-center gap-1.5 rounded-[6px] border border-[#262626] bg-[#111111] px-2.5 py-1.5 text-[12px] text-[#A1A1A1] hover:border-[#404040] hover:text-[#F5F5F5]"
                            >
                              <span>Open source</span>
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          )}
                        </div>

                        <blockquote className="mt-3 border-l-2 border-[#262626] pl-3 text-[13px] leading-relaxed text-[#A1A1A1]">
                          {ev.evidence_excerpt}
                        </blockquote>
                      </article>
                    )
                  })}
                </div>
              )}
            </section>

            {/* 3. GitHub verification */}
            <section className="rounded-[8px] border border-[#262626] bg-[#0B0B0B] p-5 sm:p-6">
              <h3 className="text-[14px] font-medium text-[#F5F5F5]">
                GitHub verification
              </h3>

              {(opp.github_matches ?? []).length === 0 ? (
                <p className="mt-2 text-[13px] text-[#A1A1A1]">
                  No matching GitHub issue or discussion was found in the sources checked.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {(opp.github_matches ?? []).map((m) => (
                    <div
                      key={m.id}
                      className="rounded-[6px] border border-[#262626] bg-[#111111] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <a
                          href={m.github_issue_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#F5F5F5] hover:underline"
                        >
                          <span>
                            {m.github_issue_number ? `#${m.github_issue_number} ` : ''}
                            {m.github_issue_title}
                          </span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                        <span className="rounded border border-[#262626] bg-[#0B0B0B] px-2 py-0.5 font-mono text-[11px] uppercase text-[#A1A1A1]">
                          {m.github_issue_state}
                        </span>
                      </div>
                      <p className="mt-2 text-[12px] text-[#A1A1A1]">
                        {m.match_reason}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 4. AI Analysis & 5. Contribution Guidance */}
            <div className="grid gap-4 lg:grid-cols-2">
              <section className="rounded-[8px] border border-[#262626] bg-[#0B0B0B] p-5 sm:p-6">
                <h3 className="text-[14px] font-medium text-[#F5F5F5]">
                  Technical analysis
                </h3>
                <dl className="mt-4 space-y-4 text-[13px]">
                  <div>
                    <dt className="font-mono text-[11px] uppercase text-[#737373]">
                      Affected functionality
                    </dt>
                    <dd className="mt-1 text-[#A1A1A1]">
                      {opp.affected_functionality || 'Not specified'}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11px] uppercase text-[#737373]">
                      Possible causes (Hypothesis)
                    </dt>
                    <dd className="mt-1 text-[#A1A1A1]">
                      {opp.possible_cause || 'Not enough evidence to form a hypothesis.'}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11px] uppercase text-[#737373]">
                      Reproduction steps (Evidence-backed)
                    </dt>
                    <dd className="mt-1 text-[#A1A1A1]">
                      {opp.reproduction_steps?.length ? (
                        <ol className="list-decimal space-y-1 pl-4">
                          {opp.reproduction_steps.map((step, i) => (
                            <li key={i}>{step}</li>
                          ))}
                        </ol>
                      ) : (
                        'No explicit reproduction steps provided in the source discussions.'
                      )}
                    </dd>
                  </div>
                  {opp.relevant_technologies?.length > 0 && (
                    <div>
                      <dt className="font-mono text-[11px] uppercase text-[#737373]">
                        Relevant technologies
                      </dt>
                      <dd className="mt-2 flex flex-wrap gap-1.5">
                        {opp.relevant_technologies.map((tech) => (
                          <span
                            key={tech}
                            className="rounded border border-[#262626] bg-[#111111] px-2 py-0.5 font-mono text-[11px] text-[#A1A1A1]"
                          >
                            {tech}
                          </span>
                        ))}
                      </dd>
                    </div>
                  )}
                </dl>
              </section>

              <section className="rounded-[8px] border border-[#262626] bg-[#0B0B0B] p-5 sm:p-6">
                <h3 className="text-[14px] font-medium text-[#F5F5F5]">
                  Contribution guidance
                </h3>
                <dl className="mt-4 space-y-4 text-[13px]">
                  <div>
                    <dt className="font-mono text-[11px] uppercase text-[#737373]">
                      Suggested technical direction
                    </dt>
                    <dd className="mt-1 text-[#A1A1A1]">
                      {opp.suggested_technical_direction ||
                        'Inspect the related modules and reproduce locally.'}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11px] uppercase text-[#737373]">
                      Suggested investigation steps
                    </dt>
                    <dd className="mt-1 text-[#A1A1A1]">
                      {opp.suggested_investigation_steps?.length ? (
                        <ul className="list-disc space-y-1 pl-4">
                          {opp.suggested_investigation_steps.map((step, i) => (
                            <li key={i}>{step}</li>
                          ))}
                        </ul>
                      ) : (
                        'Review the linked external discussions first.'
                      )}
                    </dd>
                  </div>
                  {opp.relevant_skills?.length > 0 && (
                    <div>
                      <dt className="font-mono text-[11px] uppercase text-[#737373]">
                        Relevant skills
                      </dt>
                      <dd className="mt-2 flex flex-wrap gap-1.5">
                        {opp.relevant_skills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded border border-[#262626] bg-[#111111] px-2 py-0.5 font-mono text-[11px] text-[#A1A1A1]"
                          >
                            {skill}
                          </span>
                        ))}
                      </dd>
                    </div>
                  )}
                </dl>
              </section>
            </div>

            {/* 6. Contribution Studio */}
            <section className="rounded-[8px] border border-[#262626] bg-[#0B0B0B] p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-[15px] font-medium text-[#F5F5F5]">
                    Contribution Studio
                  </h3>
                  <p className="mt-1 text-[13px] text-[#A1A1A1]">
                    Generate an editable GitHub issue draft or contributor investigation plan.
                    Nothing is posted to GitHub automatically.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={draftMutation.isPending}
                    onClick={() => draftMutation.mutate()}
                    className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#F5F5F5] px-3.5 py-2 text-[12px] font-medium text-black hover:bg-white disabled:opacity-50 cursor-pointer"
                  >
                    {draftMutation.isPending ? (
                      <InlinePulseLoader label="Generating draft..." />
                    ) : (
                      <>
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Generate GitHub Issue Draft</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={planMutation.isPending}
                    onClick={() => planMutation.mutate()}
                    className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#262626] bg-[#111111] px-3.5 py-2 text-[12px] font-medium text-[#F5F5F5] hover:border-[#404040] hover:bg-[#171717] disabled:opacity-50 cursor-pointer"
                  >
                    {planMutation.isPending ? (
                      <InlinePulseLoader label="Generating plan..." />
                    ) : (
                      <>
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Generate Contribution Plan</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {(draftMutation.error || planMutation.error) && (
                <p role="alert" className="mt-4 text-[13px] text-red-400">
                  {(draftMutation.error || planMutation.error) instanceof Error
                    ? ((draftMutation.error || planMutation.error) as Error).message
                    : 'Generation failed.'}
                </p>
              )}

              {draftText && (
                <div className="mt-5 space-y-2 border-t border-[#262626] pt-5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="issue-draft-editor"
                      className="font-mono text-[11px] uppercase text-[#A1A1A1]"
                    >
                      GitHub Issue Draft (Editable)
                    </label>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(draftText, 'draft')}
                      className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#262626] bg-[#111111] px-2.5 py-1 font-mono text-[11px] text-[#A1A1A1] hover:text-[#F5F5F5] cursor-pointer"
                    >
                      {copiedTarget === 'draft' ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <textarea
                    id="issue-draft-editor"
                    rows={12}
                    value={draftText}
                    onChange={(e) => setDraftText(e.target.value)}
                    className="w-full rounded-[6px] border border-[#262626] bg-[#080808] p-3 font-mono text-[12px] leading-relaxed text-[#F5F5F5] focus:border-[#525252] focus:outline-none"
                  />
                </div>
              )}

              {planText && (
                <div className="mt-5 space-y-2 border-t border-[#262626] pt-5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="contribution-plan-editor"
                      className="font-mono text-[11px] uppercase text-[#A1A1A1]"
                    >
                      Contribution Plan (Editable)
                    </label>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(planText, 'plan')}
                      className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#262626] bg-[#111111] px-2.5 py-1 font-mono text-[11px] text-[#A1A1A1] hover:text-[#F5F5F5] cursor-pointer"
                    >
                      {copiedTarget === 'plan' ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <textarea
                    id="contribution-plan-editor"
                    rows={12}
                    value={planText}
                    onChange={(e) => setPlanText(e.target.value)}
                    className="w-full rounded-[6px] border border-[#262626] bg-[#080808] p-3 font-mono text-[12px] leading-relaxed text-[#F5F5F5] focus:border-[#525252] focus:outline-none"
                  />
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </DashboardLayout>
  )
}
