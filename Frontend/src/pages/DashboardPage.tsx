import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { AlertCircle } from 'lucide-react'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { RepoUrlForm } from '@/components/common/RepoUrlForm'
import { EmptyState } from '@/components/common/EmptyState'
import { StatsGrid } from '@/components/dashboard/StatsGrid'
import { RecentActivityTable } from '@/components/dashboard/RecentActivityTable'
import { RecommendedRepos } from '@/components/dashboard/RecommendedRepos'
import { api } from '@/services/api'

export function DashboardPage() {
  const navigate = useNavigate()

  const summaryQuery = useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: () => api.getDashboardSummary(),
    retry: false,
  })

  const scansQuery = useQuery({
    queryKey: ['dashboard', 'recent-scans'],
    queryFn: () => api.getRecentScans(),
    retry: false,
  })

  const summary = summaryQuery.data?.summary ?? {
    repositoriesExplored: 0,
    potentialOpportunities: 0,
    externalDiscussions: 0,
    problemsVerified: 0,
  }

  const scans = scansQuery.data?.scans ?? []
  const hasAnyScans = scans.length > 0 || summary.repositoriesExplored > 0
  const backendError = summaryQuery.error || scansQuery.error

  const handleGoToScan = (repositoryUrl: string) => {
    navigate('/dashboard/scan', {
      state: { repositoryUrl },
    })
  }

  return (
    <DashboardLayout
      title="Overview"
      subtitle="Repository scanner & open-source opportunity workspace"
    >
      <div className="space-y-8">
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          <h2 className="font-serif text-3xl font-normal tracking-[-0.02em] text-[#F5F5F5] sm:text-4xl">
            Discover your next contribution.
          </h2>
          <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-[#A1A1A1]">
            Explore public GitHub repositories and uncover problems discussed
            across external developer communities.
          </p>
        </motion.section>

        {backendError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-[8px] border border-amber-500/30 bg-amber-500/5 p-4 text-[13px] text-amber-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
            <div>
              <p className="font-medium">Backend or database not connected</p>
              <p className="mt-0.5 text-[12px] text-amber-200/80">
                {backendError instanceof Error
                  ? backendError.message
                  : 'Unable to reach the IssueX backend API.'}
              </p>
            </div>
          </div>
        )}

        <section
          aria-labelledby="quick-scan-heading"
          className="rounded-[8px] border border-[#2E2E2E] bg-[#0B0B0B] p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] sm:p-6"
        >
          <label
            id="quick-scan-heading"
            htmlFor="dashboard-repo-input"
            className="text-[14px] font-medium text-[#F5F5F5]"
          >
            Scan a GitHub repository
          </label>
          <p className="mt-1 text-[13px] text-[#A1A1A1]">
            Enter a public repository URL to inspect metadata and start a scan.
          </p>
          <div className="mt-4">
            <RepoUrlForm
              buttonLabel="Run scan"
              onValidSubmit={handleGoToScan}
              compact
            />
          </div>
        </section>

        <StatsGrid summary={summary} isLoading={summaryQuery.isLoading} />

        {!summaryQuery.isLoading && !scansQuery.isLoading && !hasAnyScans && (
          <EmptyState
            title="Your workspace is waiting for its first repository scan."
            description="Once you scan a public GitHub repository, IssueX will discover external discussions, extract recurring problems, and check existing GitHub issues."
            actionLabel="Scan your first repository"
            actionTo="/dashboard/scan"
          />
        )}

        <RecentActivityTable scans={scans} isLoading={scansQuery.isLoading} />

        <RecommendedRepos onPrefillRepo={handleGoToScan} />
      </div>
    </DashboardLayout>
  )
}
