const GITHUB_URL_REGEX = /^(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?(?:\/.*)?$/i;
const RESERVED_OWNERS = new Set([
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
]);
export function parseGitHubRepoUrl(input) {
    const trimmed = input.trim();
    const match = trimmed.match(GITHUB_URL_REGEX);
    if (!match)
        return null;
    const [, owner, repo] = match;
    if (RESERVED_OWNERS.has(owner.toLowerCase()) || repo.startsWith('.')) {
        return null;
    }
    return {
        owner,
        repo,
        normalizedUrl: `https://github.com/${owner}/${repo}`,
    };
}
const TRACKING_PARAMS = new Set([
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_term',
    'utm_content',
    'fbclid',
    'gclid',
    'ref',
    'ref_src',
    's',
]);
export function normalizeExternalUrl(rawUrl) {
    try {
        const parsed = new URL(rawUrl);
        parsed.hash = '';
        for (const key of [...parsed.searchParams.keys()]) {
            if (TRACKING_PARAMS.has(key.toLowerCase())) {
                parsed.searchParams.delete(key);
            }
        }
        const normalized = parsed.toString();
        return normalized.endsWith('/') ? normalized.slice(0, -1) : normalized;
    }
    catch {
        return rawUrl.trim();
    }
}
export function detectSourcePlatform(url, explicitSource) {
    const lower = url.toLowerCase();
    if (lower.includes('reddit.com'))
        return 'Reddit';
    if (lower.includes('stackoverflow.com') || lower.includes('stackexchange.com')) {
        return 'Stack Overflow';
    }
    if (lower.includes('news.ycombinator.com'))
        return 'Hacker News';
    if (lower.includes('dev.to'))
        return 'DEV Community';
    if (lower.includes('medium.com'))
        return 'Medium';
    if (lower.includes('discourse') || lower.includes('discuss.'))
        return 'Developer Forum';
    if (explicitSource)
        return explicitSource;
    try {
        return new URL(url).hostname.replace(/^www\./, '');
    }
    catch {
        return 'Web';
    }
}
