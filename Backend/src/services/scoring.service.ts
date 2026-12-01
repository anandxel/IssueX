import type {
  DifficultyLevel,
  EvidenceStrength,
  OpportunityStatus,
  ProblemCategory,
} from '../types/index.js'

export interface ScoreResult {
  evidenceStrength: EvidenceStrength
  relevanceScore: number
  scoreExplanation: string
}

/**
 * Explainable, well-differentiated Opportunity Score (0-100) based on:
 * 1. Independent discussions & platform diversity
 * 2. Actionability (reproduction steps, technical context, versions, technologies)
 * 3. Category impact (bug/installation/performance vs docs vs feature request)
 * 4. Extraction quality & model relevance confidence
 * 5. GitHub tracking status & contributor readiness
 */
export function computeOpportunityScore(params: {
  evidenceCount: number
  uniquePlatforms: number
  confidence: number
  fullExtractionCount?: number
  status: OpportunityStatus
  maxGitHubMatchScore?: number
  category?: ProblemCategory
  reproductionStepsCount?: number
  hasTechnicalContext?: boolean
  hasAffectedVersions?: boolean
  hasTechnologies?: boolean
  difficulty?: DifficultyLevel
}): ScoreResult {
  const {
    evidenceCount,
    uniquePlatforms,
    confidence,
    fullExtractionCount = evidenceCount,
    status,
    maxGitHubMatchScore = 0,
    category = 'other',
    reproductionStepsCount = 0,
    hasTechnicalContext = false,
    hasAffectedVersions = false,
    hasTechnologies = false,
    difficulty = 'Medium',
  } = params

  // 1. Evidence breadth & recurrence (max 38)
  const discussionPoints =
    evidenceCount >= 4 ? 26 : evidenceCount === 3 ? 21 : evidenceCount === 2 ? 15 : 8
  const platformPoints =
    uniquePlatforms >= 3 ? 12 : uniquePlatforms === 2 ? 8 : 4

  // 2. Actionability & technical completeness (max 20)
  const reproPoints =
    reproductionStepsCount >= 2 ? 8 : reproductionStepsCount === 1 ? 4 : 0
  const contextPoints = hasTechnicalContext ? 5 : 0
  const metaPoints = (hasAffectedVersions ? 4 : 0) + (hasTechnologies ? 3 : 0)

  // 3. Category impact (max 12)
  const categoryPoints =
    category === 'bug' || category === 'installation' || category === 'performance'
      ? 12
      : category === 'documentation'
        ? 8
        : 5

  // 4. Relevance confidence & extraction quality (max 18)
  const confidencePoints = Math.round(Math.max(0, Math.min(1, confidence)) * 12)
  const qualityRatio = evidenceCount > 0 ? fullExtractionCount / evidenceCount : 0
  const qualityPoints = Math.round(qualityRatio * 6)

  // 5. GitHub tracking status & contributor accessibility (max 12)
  const trackingPoints =
    status === 'Potentially untracked'
      ? 10
      : status === 'Needs verification'
        ? 5
        : Math.max(0, Math.round((1 - maxGitHubMatchScore) * 3))
  const difficultyPoints = difficulty === 'Easy' ? 2 : difficulty === 'Medium' ? 1 : 0

  const relevanceScore = Math.min(
    100,
    Math.max(
      15,
      discussionPoints +
        platformPoints +
        reproPoints +
        contextPoints +
        metaPoints +
        categoryPoints +
        confidencePoints +
        qualityPoints +
        trackingPoints +
        difficultyPoints,
    ),
  )

  let evidenceStrength: EvidenceStrength = 'Low'
  if (
    relevanceScore >= 72 ||
    evidenceCount >= 3 ||
    (evidenceCount >= 2 && uniquePlatforms >= 2)
  ) {
    evidenceStrength = 'Strong'
  } else if (relevanceScore >= 50 || evidenceCount >= 2 || confidence >= 0.78) {
    evidenceStrength = 'Moderate'
  }

  const scoreExplanation = `${evidenceCount} discussion(s) across ${uniquePlatforms} platform(s), ${fullExtractionCount} full extraction(s), ${reproductionStepsCount} repro step(s), ${(confidence * 100).toFixed(0)}% relevance, status: ${status}.`

  return {
    evidenceStrength,
    relevanceScore,
    scoreExplanation,
  }
}
