import axios from 'axios'
import { env } from '../../config/env.js'
import { LIMITS } from '../../config/constants.js'
import type { GitHubDiscussionItem } from '../../types/index.js'

/**
 * Fetches public GitHub Discussions via GraphQL API when GITHUB_TOKEN is available.
 * Fails gracefully if Discussions are disabled or token is absent.
 */
export async function fetchRepositoryDiscussions(
  owner: string,
  repo: string,
  limit = LIMITS.MAX_GITHUB_DISCUSSIONS_FETCH,
): Promise<GitHubDiscussionItem[]> {
  if (!env.githubToken) {
    return []
  }

  const query = `
    query($owner: String!, $repo: String!, $limit: Int!) {
      repository(owner: $owner, name: $repo) {
        hasDiscussionsEnabled
        discussions(first: $limit, orderBy: { field: UPDATED_AT, direction: DESC }) {
          nodes {
            number
            title
            bodyText
            url
            createdAt
            category {
              name
            }
          }
        }
      }
    }
  `

  try {
    const { data } = await axios.post(
      'https://api.github.com/graphql',
      { query, variables: { owner, repo, limit } },
      {
        timeout: LIMITS.HTTP_TIMEOUT_MS,
        headers: {
          Authorization: `Bearer ${env.githubToken}`,
          'User-Agent': 'IssueX-Scanner/1.0',
          'Content-Type': 'application/json',
        },
      },
    )

    const repoNode = data?.data?.repository
    if (!repoNode?.hasDiscussionsEnabled) return []

    const nodes = repoNode?.discussions?.nodes
    if (!Array.isArray(nodes)) return []

    return nodes.map((n: Record<string, unknown>) => ({
      number: Number(n.number ?? 0),
      title: String(n.title ?? ''),
      body: String(n.bodyText ?? '').slice(0, 1000),
      url: String(n.url ?? ''),
      created_at: String(n.createdAt ?? ''),
      category:
        typeof n.category === 'object' && n.category !== null
          ? String((n.category as Record<string, unknown>).name ?? '')
          : undefined,
    }))
  } catch {
    return []
  }
}
