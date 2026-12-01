export type ScanStatus =
  | 'queued'
  | 'running'
  | 'completed'
  | 'partially_completed'
  | 'failed'

export type OpportunityStatus =
  | 'Potentially untracked'
  | 'Already tracked'
  | 'Needs verification'

export type ProblemCategory =
  | 'bug'
  | 'documentation'
  | 'feature_request'
  | 'performance'
  | 'installation'
  | 'other'

export type DifficultyLevel = 'Easy' | 'Medium' | 'Advanced'
export type EvidenceStrength = 'Low' | 'Moderate' | 'Strong'

export interface GitHubRepoMetadata {
  owner: string
  name: string
  full_name: string
  github_url: string
  description: string | null
  language: string | null
  stars: number
  forks: number
  open_issues_count: number
  topics: string[]
  default_branch: string
  created_at: string
  updated_at: string
}

export interface GitHubIssueItem {
  number: number
  title: string
  body: string
  state: string
  html_url: string
  labels: string[]
  comments: number
  created_at: string
  updated_at: string
}

export interface GitHubDiscussionItem {
  number: number
  title: string
  body: string
  url: string
  created_at: string
  category?: string
}

export interface SearchResult {
  title: string
  url: string
  normalizedUrl: string
  sourcePlatform: string
  snippet?: string
  publishedAt?: string
  community?: string
  engagement?: string
  discoveryQuery: string
  resultType: 'discussion' | 'organic'
}

export interface ExtractedPost {
  searchResultId?: string
  title: string
  url: string
  sourcePlatform: string
  extractedContent: string | null
  author?: string | null
  publishedAt?: string | null
  extractionStatus: 'success' | 'partial' | 'failed' | 'skipped'
  extractionError?: string | null
  contentHash?: string | null
}

export interface ExtractedProblemCandidate {
  title: string
  description: string
  category: ProblemCategory
  technicalContext: string
  possibleCause: string
  affectedFunctionality: string
  evidenceExcerpt: string
  reproductionSteps: string[]
  affectedVersions: string[]
  relevantTechnologies: string[]
  confidence: number
  sourceUrl: string
  sourcePostIndex: number
}

export interface ClusteredProblem {
  title: string
  description: string
  category: ProblemCategory
  technicalContext: string
  possibleCause: string
  affectedFunctionality: string
  reproductionSteps: string[]
  affectedVersions: string[]
  relevantTechnologies: string[]
  suggestedInvestigationSteps: string[]
  suggestedTechnicalDirection: string
  relevantSkills: string[]
  difficulty: DifficultyLevel
  confidence: number
  evidenceItems: Array<{
    postIndex: number
    excerpt: string
    relevance: number
  }>
}
