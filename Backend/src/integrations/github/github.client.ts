import axios, { type AxiosInstance } from 'axios'
import { env } from '../../config/env.js'
import { LIMITS } from '../../config/constants.js'

export function createGitHubRestClient(): AxiosInstance {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'IssueX-Scanner/1.0',
    'X-GitHub-Api-Version': '2022-11-28',
  }

  if (env.githubToken) {
    headers.Authorization = `Bearer ${env.githubToken}`
  }

  return axios.create({
    baseURL: 'https://api.github.com',
    timeout: LIMITS.HTTP_TIMEOUT_MS,
    headers,
  })
}

export async function checkGitHubHealth(): Promise<{
  ok: boolean
  authenticated: boolean
  message: string
}> {
  try {
    const client = createGitHubRestClient()
    const res = await client.get('/rate_limit')
    const core = res.data?.resources?.core
    return {
      ok: true,
      authenticated: Boolean(env.githubToken),
      message: `GitHub API reachable (remaining: ${core?.remaining ?? 'unknown'}/${core?.limit ?? 'unknown'})`,
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'GitHub API unreachable'
    return {
      ok: false,
      authenticated: Boolean(env.githubToken),
      message: msg,
    }
  }
}
