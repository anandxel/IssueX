import type {
  ExtractedPost,
  GitHubDiscussionItem,
  GitHubIssueItem,
  GitHubRepoMetadata,
} from '../../types/index.js'

export function buildProblemExtractionPrompt(
  repo: GitHubRepoMetadata,
  readmeExcerpt: string,
  posts: ExtractedPost[],
): string {
  const formattedPosts = posts
    .map(
      (p, idx) => `--- POST ${idx} ---
Platform: ${p.sourcePlatform}
Title: ${p.title}
URL: ${p.url}
Content:
${(p.extractedContent ?? '').slice(0, 2800)}
`,
    )
    .join('\n')

  return `You are analyzing external developer discussions about the GitHub repository "${repo.full_name}".
Repository description: ${repo.description ?? 'N/A'}
Primary language: ${repo.language ?? 'Unknown'}
README context:
${readmeExcerpt.slice(0, 1500)}

Extract genuine, concrete software problems, recurring user complaints, documentation gaps, installation/configuration errors, or feature gaps specifically relevant to "${repo.name}".
Rules:
- Only extract problems actually supported by the post text.
- Ignore unrelated chatter, spam, or generic praise.
- Mark possible_cause clearly as a hypothesis, not confirmed fact.
- Only include reproduction_steps if explicitly described in the post.
- Set category to one of: "bug", "documentation", "feature_request", "performance", "installation", "other".

Posts to analyze:
${formattedPosts}

Return strictly valid JSON matching this schema:
{
  "problems": [
    {
      "post_index": 0,
      "title": "Concise problem title",
      "description": "Clear description of what users are experiencing",
      "category": "bug",
      "technical_context": "Relevant technical context or environment",
      "possible_cause": "Hypothesis: ...",
      "affected_functionality": "Component or workflow affected",
      "evidence_excerpt": "Direct short quote or summary from the post",
      "reproduction_steps": [],
      "affected_versions": [],
      "relevant_technologies": [],
      "confidence": 0.8
    }
  ]
}`
}

export function buildClusteringPrompt(
  repo: GitHubRepoMetadata,
  candidates: Array<{
    index: number
    title: string
    description: string
    category: string
    technicalContext: string
    evidenceExcerpt: string
    postIndex: number
  }>,
): string {
  return `You are deduplicating and clustering extracted user problems for "${repo.full_name}".
Group candidates that describe the SAME underlying problem (even if worded differently), and keep distinct problems separate.
Do NOT merge unrelated issues just because they share keywords.

Difficulty rubric:
- "Easy": documentation gaps, unclear error messages, configuration defaults, or isolated single-file fixes (good first issue).
- "Medium": localized bugs, API/validation edge cases, or moderate multi-step debugging.
- "Advanced": concurrency, reverse-proxy/networking internals, build/native toolchain issues, or cross-module architecture changes.

Candidates:
${JSON.stringify(candidates, null, 2)}

Return strictly valid JSON:
{
  "clusters": [
    {
      "title": "Canonical problem title",
      "description": "Combined clear problem description",
      "category": "bug",
      "technical_context": "Technical context",
      "possible_cause": "Hypothesis: ...",
      "affected_functionality": "Affected area",
      "reproduction_steps": [],
      "affected_versions": [],
      "relevant_technologies": [],
      "suggested_investigation_steps": ["Step 1", "Step 2"],
      "suggested_technical_direction": "Concise direction for a contributor",
      "relevant_skills": ["TypeScript", "Networking"],
      "difficulty": "Medium",
      "confidence": 0.82,
      "candidate_indices": [0]
    }
  ]
}`
}

export function buildGitHubMatchPrompt(
  problem: {
    title: string
    description: string
    technicalContext: string
  },
  candidateIssues: GitHubIssueItem[],
  candidateDiscussions: GitHubDiscussionItem[],
): string {
  const issuesPayload = candidateIssues.slice(0, 12).map((i) => ({
    number: i.number,
    title: i.title,
    state: i.state,
    url: i.html_url,
    body_excerpt: i.body.slice(0, 350),
  }))

  const discussionsPayload = candidateDiscussions.slice(0, 6).map((d) => ({
    number: d.number,
    title: d.title,
    url: d.url,
    body_excerpt: d.body.slice(0, 300),
  }))

  return `Compare the following externally discovered problem against existing GitHub issues and discussions.

External Problem:
Title: ${problem.title}
Description: ${problem.description}
Technical Context: ${problem.technicalContext}

Candidate GitHub Issues:
${JSON.stringify(issuesPayload, null, 2)}

Candidate GitHub Discussions:
${JSON.stringify(discussionsPayload, null, 2)}

Determine whether any GitHub issue or discussion tracks the SAME underlying problem.
Be conservative: do not mark unrelated issues as matches.

Return strictly valid JSON:
{
  "status": "Potentially untracked" | "Already tracked" | "Needs verification",
  "matches": [
    {
      "type": "issue" | "discussion",
      "number": 123,
      "title": "Issue title",
      "url": "https://github.com/...",
      "state": "open",
      "match_score": 0.85,
      "match_reason": "Explanation of why this matches or partially overlaps"
    }
  ]
}`
}

export function buildIssueDraftPrompt(problem: {
  repositoryFullName: string
  title: string
  description: string
  technicalContext: string | null
  possibleCause: string | null
  reproductionSteps: string[]
  evidenceUrls: string[]
}): string {
  return `Generate a clear, respectful, well-structured GitHub issue draft for "${problem.repositoryFullName}".
Do NOT claim a cause is confirmed fact unless stated in the evidence. Do NOT invent reproduction steps that are not supported.

Problem Title: ${problem.title}
Description: ${problem.description}
Technical Context: ${problem.technicalContext ?? 'Not specified'}
Possible Cause (Hypothesis): ${problem.possibleCause ?? 'Not specified'}
Reproduction Steps: ${JSON.stringify(problem.reproductionSteps)}
Supporting External Discussions:
${problem.evidenceUrls.map((u) => `- ${u}`).join('\n')}

Return clean, readable plain text ONLY. Do NOT use Markdown syntax (no #, ##, **, __, *, or backticks). Use simple capitalized section labels and numbered or indented plain lines with sections:
SUGGESTED TITLE
PROBLEM DESCRIPTION
EXPECTED BEHAVIOUR
ACTUAL BEHAVIOUR
REPRODUCTION STEPS (or note that reproduction needs confirmation)
SUPPORTING EXTERNAL DISCUSSIONS
SUGGESTED INVESTIGATION AREAS`
}

export function buildContributionPlanPrompt(problem: {
  repositoryFullName: string
  title: string
  description: string
  technicalContext: string | null
  possibleCause: string | null
  relevantTechnologies: string[]
  difficulty: string
}): string {
  return `Create a practical, developer-focused contribution plan for an open-source contributor investigating this problem in "${problem.repositoryFullName}".

Problem: ${problem.title}
Description: ${problem.description}
Technical Context: ${problem.technicalContext ?? 'Not specified'}
Hypothesis: ${problem.possibleCause ?? 'Not specified'}
Technologies: ${problem.relevantTechnologies.join(', ') || 'General'}
Estimated Difficulty: ${problem.difficulty}

Return clean, readable plain text ONLY. Do NOT use Markdown syntax (no #, ##, **, __, *, or backticks). Use simple capitalized section headings and numbered steps covering:
1. VERIFICATION & REPRODUCTION STRATEGY
2. CODEBASE AREAS TO INSPECT
3. ROOT-CAUSE INVESTIGATION CHECKLIST
4. TESTING & PR PREPARATION`
}
