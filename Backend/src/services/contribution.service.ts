import { getSupabaseClient } from '../config/supabase.js'
import { generateMarkdownText } from '../integrations/gemini/gemini.client.js'
import {
  buildContributionPlanPrompt,
  buildIssueDraftPrompt,
} from '../integrations/gemini/prompts.js'
import { AppError } from '../utils/errors.js'

async function getProblemContext(problemId: string) {
  const supabase = getSupabaseClient()
  const { data: problem, error } = await supabase
    .from('problems')
    .select(
      `
      *,
      repositories:repository_id (full_name, github_url, language),
      problem_evidence (
        evidence_excerpt,
        external_posts:external_post_id (url, title, source_platform)
      )
    `,
    )
    .eq('id', problemId)
    .single()

  if (error || !problem) {
    throw new AppError('Opportunity not found.', 404, 'OPPORTUNITY_NOT_FOUND')
  }

  return problem
}

function stripMarkdownSyntax(text: string): string {
  return text
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/`{1,3}([^`]+)`{1,3}/g, '$1')
    .replace(/^\s*[-*]\s+/gm, '• ')
    .trim()
}

export async function generateGitHubIssueDraft(problemId: string): Promise<{
  draft: string
}> {
  const problem = await getProblemContext(problemId)
  const repoFullName =
    (problem.repositories as { full_name?: string } | null)?.full_name ?? 'unknown/repo'
  const evidenceUrls = Array.isArray(problem.problem_evidence)
    ? problem.problem_evidence
        .map((e: { external_posts?: { url?: string } | null }) => e.external_posts?.url)
        .filter((u: string | undefined): u is string => Boolean(u))
    : []

  const prompt = buildIssueDraftPrompt({
    repositoryFullName: repoFullName,
    title: problem.title,
    description: problem.description,
    technicalContext: problem.technical_context,
    possibleCause: problem.possible_cause,
    reproductionSteps: Array.isArray(problem.reproduction_steps)
      ? problem.reproduction_steps
      : [],
    evidenceUrls,
  })

  const rawDraft = await generateMarkdownText(prompt)
  return { draft: stripMarkdownSyntax(rawDraft) }
}

export async function generateContributionPlan(problemId: string): Promise<{
  plan: string
}> {
  const problem = await getProblemContext(problemId)
  const repoFullName =
    (problem.repositories as { full_name?: string } | null)?.full_name ?? 'unknown/repo'

  const prompt = buildContributionPlanPrompt({
    repositoryFullName: repoFullName,
    title: problem.title,
    description: problem.description,
    technicalContext: problem.technical_context,
    possibleCause: problem.possible_cause,
    relevantTechnologies: Array.isArray(problem.relevant_technologies)
      ? problem.relevant_technologies
      : [],
    difficulty: problem.difficulty ?? 'Medium',
  })

  const rawPlan = await generateMarkdownText(prompt)
  return { plan: stripMarkdownSyntax(rawPlan) }
}
