import { LIMITS } from '../config/constants.js';
import { searchGoogleViaScrapingdog } from '../integrations/scrapingdog/google-search.js';
const MAX_AGE_MONTHS = 10;
function getRecencyCutoffDate() {
    const cutoff = new Date();
    cutoff.setMonth(cutoff.getMonth() - MAX_AGE_MONTHS);
    return cutoff;
}
function getGoogleAfterDateParam() {
    const cutoff = new Date();
    cutoff.setMonth(cutoff.getMonth() - MAX_AGE_MONTHS);
    return cutoff.toISOString().slice(0, 10);
}
function isWithinRecentWindow(publishedAt) {
    if (!publishedAt)
        return true;
    const parsed = Date.parse(publishedAt);
    if (Number.isNaN(parsed))
        return true;
    return parsed >= getRecencyCutoffDate().getTime();
}
export function buildSearchQueries(repo) {
    const name = repo.name;
    const owner = repo.owner;
    const isGenericName = name.length <= 5 ||
        ['react', 'next', 'core', 'cli', 'app', 'sdk'].includes(name.toLowerCase());
    const qualifier = isGenericName ? `"${name}" ${owner}` : `"${name}"`;
    const afterDate = getGoogleAfterDateParam();
    const queries = [
        `site:reddit.com ${qualifier} bug OR issue OR problem after:${afterDate}`,
        `site:reddit.com ${qualifier} error OR broken OR "not working" after:${afterDate}`,
        `${qualifier} bug OR broken OR "not working" after:${afterDate}`,
        `${qualifier} installation OR configuration error after:${afterDate}`,
        `site:news.ycombinator.com ${qualifier} problem OR discussion after:${afterDate}`,
        `${qualifier} "error" OR "issue" developer forum after:${afterDate}`,
    ];
    return queries.slice(0, LIMITS.MAX_SEARCH_QUERIES);
}
function isRelevantToRepo(result, repo) {
    const hay = `${result.title} ${result.snippet ?? ''} ${result.url}`.toLowerCase();
    const rawName = repo.name.toLowerCase();
    const compactName = rawName.replace(/[^a-z0-9]/g, '');
    const ownerLower = repo.owner.toLowerCase();
    return (hay.includes(rawName) ||
        (compactName.length >= 4 && hay.includes(compactName)) ||
        hay.includes(ownerLower));
}
function isSkippedPlatform(url) {
    const lower = url.toLowerCase();
    return lower.includes('stackoverflow.com') || lower.includes('stackexchange.com');
}
function scoreSearchResult(result, repo) {
    let score = 0;
    const text = `${result.title} ${result.snippet ?? ''}`.toLowerCase();
    const repoLower = repo.name.toLowerCase();
    if (result.resultType === 'discussion')
        score += 25;
    if (['Reddit', 'Hacker News', 'Developer Forum', 'DEV Community'].includes(result.sourcePlatform)) {
        score += 25;
    }
    if (text.includes(repoLower))
        score += 20;
    if (/\b(bug|error|fail|issue|broken|crash|fix|problem|confusing|proxy|config)\b/.test(text)) {
        score += 15;
    }
    if (result.snippet && result.snippet.length > 40)
        score += 5;
    return score;
}
export async function discoverExternalDiscussions(repo) {
    const queries = buildSearchQueries(repo);
    const deduped = new Map();
    const warnings = [];
    for (const query of queries) {
        try {
            const results = await searchGoogleViaScrapingdog(query);
            for (const r of results) {
                if (isSkippedPlatform(r.url))
                    continue;
                if (!isRelevantToRepo(r, repo))
                    continue;
                if (!isWithinRecentWindow(r.publishedAt))
                    continue;
                if (!deduped.has(r.normalizedUrl)) {
                    deduped.set(r.normalizedUrl, r);
                }
            }
        }
        catch (err) {
            const msg = err instanceof Error ? err.message : 'Search query failed';
            warnings.push(`Search query failed (${query}): ${msg}`);
        }
    }
    const allResults = [...deduped.values()];
    const ranked = [...allResults].sort((a, b) => {
        const scoreDiff = scoreSearchResult(b, repo) - scoreSearchResult(a, repo);
        if (scoreDiff !== 0)
            return scoreDiff;
        return a.normalizedUrl.localeCompare(b.normalizedUrl);
    });
    // Allow up to 7 Reddit threads and up to 8 other forum/HN threads
    const selectedForScraping = [];
    let redditCount = 0;
    for (const item of ranked) {
        if (selectedForScraping.length >= LIMITS.MAX_SCRAPE_PAGES)
            break;
        if (item.sourcePlatform === 'Reddit') {
            if (redditCount >= 7)
                continue;
            redditCount += 1;
        }
        selectedForScraping.push(item);
    }
    return {
        allResults,
        selectedForScraping,
        warnings,
    };
}
