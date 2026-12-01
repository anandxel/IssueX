export type OpportunityStatus =
  | 'Potentially untracked'
  | 'Needs verification'
  | 'Already tracked'

export type DifficultyLevel = 'Easy' | 'Medium' | 'Advanced'
export type EvidenceStrength = 'Low' | 'Moderate' | 'Strong'

export type ProblemCategory =
  | 'bug'
  | 'documentation'
  | 'feature_request'
  | 'performance'
  | 'installation'
  | 'other'

export type ScanStatus =
  | 'queued'
  | 'running'
  | 'completed'
  | 'partially_completed'
  | 'failed'

export interface PreviewOpportunity {
  id: string
  repository: string
  repoOwner: string
  problem: string
  evidenceCount: number
  sources: string[]
  status: OpportunityStatus
  difficulty: DifficultyLevel
}

export interface SuggestedRepo {
  id: string
  name: string
  fullName: string
  url: string
  description: string
  language: string
}

export interface DashboardLocationState {
  repositoryUrl?: string
}

export interface RepositoryMetadata {
  id?: string
  owner: string
  name: string
  full_name: string
  github_url: string
  description: string | null
  language: string | null
  stars: number
  forks: number
  open_issues_count?: number
  topics?: string[]
  default_branch?: string
  created_at?: string
  updated_at?: string
}

export interface DashboardSummary {
  repositoriesExplored: number
  potentialOpportunities: number
  externalDiscussions: number
  problemsVerified: number
}

export interface RecentScanItem {
  id: string
  status: ScanStatus
  current_stage: string
  progress: number
  total_search_results: number
  extracted_discussions: number
  problems_found: number
  github_matches_found: number
  warnings?: string[]
  error_message?: string | null
  started_at: string | null
  completed_at: string | null
  created_at: string
  repositories: RepositoryMetadata | null
}

export interface ExternalPostEvidence {
  id: string
  evidence_excerpt: string
  relevance: number
  external_posts: {
    id: string
    title: string
    url: string
    source_platform: string
    extracted_content?: string | null
    author?: string | null
    published_at: string | null
    extraction_status: 'success' | 'partial' | 'failed' | 'skipped'
    extraction_error?: string | null
  } | null
}

export interface GitHubMatchItem {
  id: string
  github_issue_number: number | null
  github_issue_url: string
  github_issue_title: string
  github_issue_state: string
  match_type: 'issue' | 'discussion'
  match_score: number
  match_reason: string
}

export interface OpportunityRecord {
  id: string
  scan_id: string
  repository_id: string
  title: string
  description: string
  category: ProblemCategory
  technical_context: string | null
  possible_cause: string | null
  affected_functionality: string | null
  reproduction_steps: string[]
  affected_versions: string[]
  relevant_technologies: string[]
  suggested_investigation_steps: string[]
  suggested_technical_direction: string | null
  relevant_skills: string[]
  status: OpportunityStatus
  difficulty: DifficultyLevel
  confidence: number
  evidence_strength: EvidenceStrength
  relevance_score: number
  score_explanation: string | null
  created_at: string
  repositories?: RepositoryMetadata | null
  scans?: {
    id: string
    status: ScanStatus
    created_at: string
    completed_at: string | null
  } | null
  problem_evidence?: ExternalPostEvidence[]
  github_matches?: GitHubMatchItem[]
}

export interface SavedOpportunityItem {
  id: string
  workspace_id: string
  problem_id: string
  created_at: string
  problems: OpportunityRecord | null
}

export interface RankedGitHubIssue {
  number: number
  title: string
  body: string
  state: string
  html_url: string
  labels: string[]
  comments: number
  created_at: string
  updated_at: string
  score: number
  highlightReason: string
}
