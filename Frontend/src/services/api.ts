import type {
  DashboardSummary,
  OpportunityRecord,
  RankedGitHubIssue,
  RecentScanItem,
  RepositoryMetadata,
  SavedOpportunityItem,
  ScanStatus,
} from '@/types'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') ||
  'http://localhost:5000/api'

const WORKSPACE_STORAGE_KEY = 'issuex_workspace_id'

export function getWorkspaceId(): string {
  let existing = localStorage.getItem(WORKSPACE_STORAGE_KEY)
  if (!existing) {
    existing =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `ws_${crypto.randomUUID()}`
        : `ws_${Math.random().toString(36).slice(2, 12)}`
    localStorage.setItem(WORKSPACE_STORAGE_KEY, existing)
  }
  return existing
}

export class ApiError extends Error {
  public readonly status: number
  public readonly code?: string

  constructor(message: string, status: number, code?: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'x-workspace-id': getWorkspaceId(),
      ...(init?.headers ?? {}),
    },
  })

  const payload = await res.json().catch(() => null)

  if (!res.ok) {
    const message =
      payload?.error?.message ||
      `Request failed with status ${res.status}`
    throw new ApiError(message, res.status, payload?.error?.code)
  }

  return payload as T
}

export const api = {
  getDashboardSummary: () =>
    apiFetch<{ summary: DashboardSummary }>('/dashboard/summary'),

  getRecentScans: () =>
    apiFetch<{ scans: RecentScanItem[] }>('/dashboard/recent-scans'),

  validateRepository: (repositoryUrl: string) =>
    apiFetch<{ repository: RepositoryMetadata }>('/repositories/validate', {
      method: 'POST',
      body: JSON.stringify({ repositoryUrl }),
    }),

  getTopGitHubIssues: (owner: string, repo: string) =>
    apiFetch<{ issues: RankedGitHubIssue[] }>(
      `/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/top-issues`,
    ),

  getRepositoriesByStack: (stacks: string[]) => {
    const qs = new URLSearchParams()
    if (stacks.length > 0) qs.set('stacks', stacks.join(','))
    return apiFetch<{
      repositories: Array<{
        full_name: string
        name: string
        owner: string
        github_url: string
        language: string | null
        description: string | null
        source: 'scanned' | 'catalog'
      }>
    }>(`/repositories/by-stack?${qs.toString()}`)
  },

  startScan: (repositoryUrl: string) =>
    apiFetch<{ scanId: string; status: ScanStatus }>('/scans', {
      method: 'POST',
      body: JSON.stringify({ repositoryUrl }),
    }),

  getScan: (scanId: string) =>
    apiFetch<{ scan: RecentScanItem }>(`/scans/${scanId}`),

  cancelScan: (scanId: string) =>
    apiFetch<{ status: ScanStatus }>(`/scans/${scanId}/cancel`, {
      method: 'POST',
    }),

  getScanResults: (scanId: string) =>
    apiFetch<{
      scan: RecentScanItem
      opportunities: OpportunityRecord[]
      externalPosts: Array<{
        id: string
        title: string
        url: string
        source_platform: string
        extraction_status: string
        extraction_error: string | null
      }>
    }>(`/scans/${scanId}/results`),

  discoverOpportunities: (params: {
    search?: string
    category?: string
    status?: string
    difficulty?: string
    sort?: string
    page?: number
  }) => {
    const qs = new URLSearchParams()
    if (params.search) qs.set('search', params.search)
    if (params.category && params.category !== 'all') qs.set('category', params.category)
    if (params.status && params.status !== 'all') qs.set('status', params.status)
    if (params.difficulty && params.difficulty !== 'all') qs.set('difficulty', params.difficulty)
    if (params.sort) qs.set('sort', params.sort)
    if (params.page) qs.set('page', String(params.page))
    return apiFetch<{
      opportunities: OpportunityRecord[]
      pagination: { page: number; limit: number; total: number }
    }>(`/opportunities?${qs.toString()}`)
  },

  getOpportunity: (id: string) =>
    apiFetch<{ opportunity: OpportunityRecord }>(`/opportunities/${id}`),

  generateIssueDraft: (id: string) =>
    apiFetch<{ draft: string }>(`/opportunities/${id}/draft`, {
      method: 'POST',
    }),

  generateContributionPlan: (id: string) =>
    apiFetch<{ plan: string }>(`/opportunities/${id}/contribution-plan`, {
      method: 'POST',
    }),

  getSavedOpportunities: () =>
    apiFetch<{ saved: SavedOpportunityItem[] }>('/saved'),

  saveOpportunity: (problemId: string) =>
    apiFetch<{ saved: { id: string; problem_id: string } }>('/saved', {
      method: 'POST',
      body: JSON.stringify({ problemId }),
    }),

  removeSavedOpportunity: (idOrProblemId: string) =>
    apiFetch<{ removed: boolean }>(`/saved/${idOrProblemId}`, {
      method: 'DELETE',
    }),
}
