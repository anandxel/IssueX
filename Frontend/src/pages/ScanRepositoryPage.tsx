import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import {
  AlertCircle,
  GitFork,
  Star,
  ExternalLink,
} from 'lucide-react'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { RepoUrlForm } from '@/components/common/RepoUrlForm'
import {
  InlinePulseLoader,
  RepositoryPreviewSkeleton,
} from '@/components/common/LoadingState'
import { TopGitHubIssuesPanel } from '@/components/dashboard/TopGitHubIssuesPanel'
import { api } from '@/services/api'
import type { DashboardLocationState, RepositoryMetadata } from '@/types'

export function ScanRepositoryPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const state = location.state as DashboardLocationState | null

  const [repoUrl, setRepoUrl] = useState(state?.repositoryUrl ?? '')
  const [repoMeta, setRepoMeta] = useState<RepositoryMetadata | null>(null)
  const [showTopIssues, setShowTopIssues] = useState(false)

  const validateMutation = useMutation({
    mutationFn: (url: string) => api.validateRepository(url),
    onSuccess: (data) => {
      setRepoMeta(data.repository)
      setRepoUrl(data.repository.github_url)
    },
  })

  const startScanMutation = useMutation({
    mutationFn: (url: string) => api.startScan(url),
    onSuccess: (data) => {
      navigate(`/dashboard/scan/${data.scanId}`)
    },
  })

  // Auto-validate if arrived from landing page or overview with a prefilled URL
  useEffect(() => {
    if (state?.repositoryUrl && !repoMeta && !validateMutation.isPending) {
      validateMutation.mutate(state.repositoryUrl)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state?.repositoryUrl])

  const handleValidateSubmit = (normalizedUrl: string) => {
    setRepoUrl(normalizedUrl)
    setRepoMeta(null)
    setShowTopIssues(false)
    validateMutation.mutate(normalizedUrl)
  }

  return (
    <DashboardLayout
      title="Scan Repository"
      subtitle="Validate a public GitHub repository and launch external problem discovery"
    >
      <div className="space-y-6">
        <section className="rounded-[8px] border border-[#2E2E2E] bg-[#0B0B0B] p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] sm:p-6">
          <h2 className="text-base font-medium text-white">
            Target GitHub repository
          </h2>
          <p className="mt-1 text-sm text-[#A1A1A1]">
            Validate repository metadata via GitHub before starting a scan.
          </p>

          <div className="mt-4">
            <RepoUrlForm
              initialValue={repoUrl}
              buttonLabel={validateMutation.isPending ? 'Checking...' : 'Fetch Repository'}
              onValidSubmit={handleValidateSubmit}
              compact
            />
          </div>

          {validateMutation.error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-[6px] border border-red-500/30 bg-red-500/5 p-3.5 text-[13px] text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
              <span>
                {validateMutation.error instanceof Error
                  ? validateMutation.error.message
                  : 'Failed to validate repository.'}
              </span>
            </div>
          )}
        </section>

        {validateMutation.isPending && <RepositoryPreviewSkeleton />}

        {repoMeta && (
          <section className="rounded-[8px] border border-[#2E2E2E] bg-[#0B0B0B] p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] sm:p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-[#262626] pb-5 sm:flex-row sm:items-start">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl font-medium text-[#F5F5F5]">
                    {repoMeta.name}
                  </h3>
                  <span className="font-mono text-xs text-[#737373]">
                    {repoMeta.owner}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#A1A1A1]">
                  {repoMeta.description || 'No description provided.'}
                </p>
              </div>

              <a
                href={repoMeta.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-[6px] border border-[#262626] bg-[#111111] px-3 py-1.5 font-mono text-xs text-[#A1A1A1] hover:border-[#404040] hover:text-[#F5F5F5]"
              >
                <span>GitHub</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div>
                <dt className="font-mono text-xs text-[#737373]">Primary language</dt>
                <dd className="mt-1 font-mono text-sm text-[#F5F5F5]">
                  {repoMeta.language || 'Unknown'}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-xs text-[#737373]">Stars</dt>
                <dd className="mt-1 flex items-center gap-1.5 font-mono text-sm text-[#F5F5F5]">
                  <Star className="h-3.5 w-3.5 text-[#737373]" aria-hidden="true" />
                  {repoMeta.stars.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-xs text-[#737373]">Forks</dt>
                <dd className="mt-1 flex items-center gap-1.5 font-mono text-sm text-[#F5F5F5]">
                  <GitFork className="h-3.5 w-3.5 text-[#737373]" aria-hidden="true" />
                  {repoMeta.forks.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-xs text-[#737373]">Last updated</dt>
                <dd className="mt-1 font-mono text-sm text-[#F5F5F5]">
                  {repoMeta.updated_at
                    ? new Date(repoMeta.updated_at).toLocaleDateString()
                    : '—'}
                </dd>
              </div>
            </dl>

            {startScanMutation.error && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-[6px] border border-red-500/30 bg-red-500/5 p-3.5 text-[13px] text-red-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
                <span>
                  {startScanMutation.error instanceof Error
                    ? startScanMutation.error.message
                    : 'Unable to start repository scan.'}
                </span>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#262626] pt-5">
              <p className="font-mono text-xs text-[#737373]">
                {repoMeta.github_url}
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowTopIssues((prev) => !prev)}
                  className="inline-flex items-center rounded-[6px] border border-[#262626] bg-[#111111] px-4 py-2 text-sm font-medium text-[#F5F5F5] transition-colors hover:border-[#404040] hover:bg-[#171717] cursor-pointer"
                >
                  {showTopIssues ? 'Hide Top GitHub Issues' : 'View Top GitHub Issues'}
                </button>
                <button
                  type="button"
                  disabled={startScanMutation.isPending}
                  onClick={() => startScanMutation.mutate(repoMeta.github_url)}
                  className="inline-flex items-center rounded-[6px] bg-[#F5F5F5] px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-white disabled:opacity-50 cursor-pointer"
                >
                  {startScanMutation.isPending ? (
                    <InlinePulseLoader label="Starting scan..." />
                  ) : (
                    <span>Start Repository Scan</span>
                  )}
                </button>
              </div>
            </div>
          </section>
        )}

        {repoMeta && showTopIssues && (
          <TopGitHubIssuesPanel owner={repoMeta.owner} repo={repoMeta.name} />
        )}
      </div>
    </DashboardLayout>
  )
}
