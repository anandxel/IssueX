import axios from 'axios'
import { createGitHubRestClient } from './github.client.js'
import { LIMITS } from '../../config/constants.js'
import { AppError } from '../../utils/errors.js'
import type { GitHubRepoMetadata } from '../../types/index.js'

export async function fetchRepositoryMetadata(
  owner: string,
  repo: string,
): Promise<GitHubRepoMetadata> {
  const client = createGitHubRestClient()

  try {
    const { data } = await client.get(`/repos/${owner}/${repo}`)
    return {
      owner: data.owner?.login ?? owner,
      name: data.name ?? repo,
      full_name: data.full_name ?? `${owner}/${repo}`,
      github_url: data.html_url ?? `https://github.com/${owner}/${repo}`,
      description: data.description ?? null,
      language: data.language ?? null,
      stars: Number(data.stargazers_count ?? 0),
      forks: Number(data.forks_count ?? 0),
      open_issues_count: Number(data.open_issues_count ?? 0),
      topics: Array.isArray(data.topics) ? data.topics : [],
      default_branch: data.default_branch ?? 'main',
      created_at: data.created_at,
      updated_at: data.updated_at,
    }
  } catch (err) {
    if (axios.isAxiosError(err)) {
      if (err.response?.status === 404) {
        throw new AppError(
          `Repository "${owner}/${repo}" was not found or is private.`,
          404,
          'GITHUB_REPO_NOT_FOUND',
        )
      }
      if (err.response?.status === 403 || err.response?.status === 429) {
        throw new AppError(
          'GitHub API rate limit exceeded. Configure GITHUB_TOKEN in Backend/.env for higher limits.',
          429,
          'GITHUB_RATE_LIMIT',
        )
      }
    }
    throw new AppError(
      `Failed to fetch repository metadata for ${owner}/${repo}.`,
      502,
      'GITHUB_API_ERROR',
    )
  }
}

export async function fetchRepositoryReadme(
  owner: string,
  repo: string,
): Promise<string> {
  const client = createGitHubRestClient()

  try {
    const { data } = await client.get(`/repos/${owner}/${repo}/readme`)
    if (data?.content && data?.encoding === 'base64') {
      const decoded = Buffer.from(data.content, 'base64').toString('utf8')
      const cleaned = decoded
        .replace(/!\[.*?\]\(.*?\)/g, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+\n/g, '\n')
        .trim()
      return cleaned.slice(0, LIMITS.MAX_README_CHARS)
    }
    return ''
  } catch {
    return ''
  }
}
