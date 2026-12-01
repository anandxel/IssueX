export interface RepoValidationResult {
  valid: boolean
  normalizedUrl?: string
  owner?: string
  repo?: string
  error?: string
}

const GITHUB_URL_REGEX =
  /^(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?(?:\/.*)?$/i

/**
 * Validates that a user-entered string resembles a public GitHub repository URL.
 * Accepts full https://github.com/owner/repo URLs as well as github.com/owner/repo.
 */
export function validateGitHubRepoUrl(input: string): RepoValidationResult {
  const trimmed = input.trim()

  if (!trimmed) {
    return {
      valid: false,
      error: 'Enter a GitHub repository URL, e.g. https://github.com/owner/repository',
    }
  }

  const match = trimmed.match(GITHUB_URL_REGEX)
  if (!match) {
    return {
      valid: false,
      error:
        'Please enter a valid GitHub repository URL (https://github.com/owner/repository).',
    }
  }

  const [, owner, repo] = match

  // Guard against common non-repository GitHub paths
  const reservedOwners = new Set([
    'features',
    'explore',
    'topics',
    'trending',
    'collections',
    'events',
    'sponsors',
    'settings',
    'marketplace',
    'pricing',
    'login',
    'signup',
    'about',
  ])

  if (reservedOwners.has(owner.toLowerCase()) || repo.startsWith('.')) {
    return {
      valid: false,
      error: 'URL does not point to a valid GitHub owner/repository path.',
    }
  }

  return {
    valid: true,
    owner,
    repo,
    normalizedUrl: `https://github.com/${owner}/${repo}`,
  }
}
