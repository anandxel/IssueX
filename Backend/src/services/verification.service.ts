import { z } from 'zod'
import { generateStructuredJson } from '../integrations/gemini/gemini.client.js'
import { buildGitHubMatchPrompt } from '../integrations/gemini/prompts.js'
import { searchRepositoryIssues } from '../integrations/github/issues.js'
import type {
  ClusteredProblem,
  GitHubDiscussionItem,
  GitHubIssueItem,
  OpportunityStatus,
} from '../types/index.js'

const MatchResponseSchema = z.object({
  status: z
    .enum(['Potentially untracked', 'Already tracked', 'Needs verification'])
    .default('Needs verification'),
  matches: z
    .array(
      z.object({
        type: z.enum(['issue', 'discussion']).default('issue'),
        number: z.number().int().nullable().optional(),
        title: z.string(),
        url: z.string().url(),
        state: z.string().default('open'),
        match_score: z.number().min(0).max(1).default(0.5),
        match_reason: z.string(),
      }),
    )
    .default([]),
})

function keywordOverlapScore(problemText: string, targetText: string): number {
  const stopWords = new Set([
    'with',
    'that',
    'this',
    'from',
    'when',
    'have',
    'does',
    'error',
    'issue',
    'problem',
    'using',
  ])
  const tokenize = (s: string) =>
    new Set(
      s
        .toLowerCase()
        .replace(/[^\w\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length > 3 && !stopWords.has(w)),
    )

  const a = tokenize(problemText)
  const b = tokenize(targetText)
  if (a.size === 0 || b.size === 0) return 0

  let intersection = 0
  for (const token of a) {
    if (b.has(token)) intersection += 1
  }
  return intersection / Math.max(1, Math.min(a.size, b.size))
}

export interface VerificationResult {
  status: OpportunityStatus
  matches: Array<{
    matchType: 'issue' | 'discussion'
    issueNumber: number | null
    issueUrl: string
    issueTitle: string
    issueState: string
    matchScore: number
    matchReason: string
  }>
}

export async function verifyProblemAgainstGitHub(
  owner: string,
  repo: string,
  problem: ClusteredProblem,
  recentIssues: GitHubIssueItem[],
  discussions: GitHubDiscussionItem[],
): Promise<VerificationResult> {
  const queryText = `${problem.title} ${problem.technicalContext}`

  // Combine pre-fetched issues with a targeted GitHub search
  const searchedIssues = await searchRepositoryIssues(owner, repo, problem.title, 8)
  const issueMap = new Map<number, GitHubIssueItem>()
  for (const issue of [...searchedIssues, ...recentIssues]) {
    if (!issueMap.has(issue.number)) {
      issueMap.set(issue.number, issue)
    }
  }

  const rankedIssues = [...issueMap.values()]
    .map((issue) => ({
      issue,
      score: keywordOverlapScore(queryText, `${issue.title} ${issue.body}`),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)
    .map((x) => x.issue)

  const rankedDiscussions = [...discussions]
    .map((d) => ({
      d,
      score: keywordOverlapScore(queryText, `${d.title} ${d.body}`),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((x) => x.d)

  if (rankedIssues.length === 0 && rankedDiscussions.length === 0) {
    return {
      status: problem.evidenceItems.length >= 2 ? 'Potentially untracked' : 'Needs verification',
      matches: [],
    }
  }

  try {
    const prompt = buildGitHubMatchPrompt(
      {
        title: problem.title,
        description: problem.description,
        technicalContext: problem.technicalContext,
      },
      rankedIssues,
      rankedDiscussions,
    )

    const raw = await generateStructuredJson<unknown>(prompt)
    const parsed = MatchResponseSchema.safeParse(raw)
    if (!parsed.success) {
      return {
        status: 'Needs verification',
        matches: [],
      }
    }

    const validMatches = parsed.data.matches
      .filter((m) => m.match_score >= 0.45)
      .map((m) => ({
        matchType: m.type,
        issueNumber: m.number ?? null,
        issueUrl: m.url,
        issueTitle: m.title,
        issueState: m.state,
        matchScore: m.match_score,
        matchReason: m.match_reason,
      }))

    let status: OpportunityStatus = parsed.data.status
    if (validMatches.length === 0 && status === 'Already tracked') {
      status = 'Potentially untracked'
    }

    return {
      status,
      matches: validMatches,
    }
  } catch {
    return {
      status: 'Needs verification',
      matches: [],
    }
  }
}
