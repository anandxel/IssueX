import { createGitHubRestClient } from './github.client.js';
import { LIMITS } from '../../config/constants.js';
function mapIssue(raw) {
    return {
        number: raw.number,
        title: raw.title,
        body: (raw.body ?? '').slice(0, 1200),
        state: raw.state,
        html_url: raw.html_url,
        labels: Array.isArray(raw.labels)
            ? raw.labels.map((l) => l.name ?? '').filter(Boolean)
            : [],
        comments: raw.comments ?? 0,
        created_at: raw.created_at,
        updated_at: raw.updated_at,
    };
}
/**
 * Fetches recent open & closed issues for a repository, excluding pull requests.
 */
export async function fetchRepositoryIssues(owner, repo, limit = LIMITS.MAX_GITHUB_ISSUES_FETCH) {
    const client = createGitHubRestClient();
    const issues = [];
    let page = 1;
    while (issues.length < limit && page <= 3) {
        const { data } = await client.get(`/repos/${owner}/${repo}/issues`, {
            params: {
                state: 'all',
                sort: 'updated',
                direction: 'desc',
                per_page: 50,
                page,
            },
        });
        if (!Array.isArray(data) || data.length === 0)
            break;
        for (const item of data) {
            if (item.pull_request)
                continue;
            issues.push(mapIssue(item));
            if (issues.length >= limit)
                break;
        }
        if (data.length < 50)
            break;
        page += 1;
    }
    return issues;
}
/**
 * Searches repository issues via GitHub Search API for candidate keywords.
 */
export async function searchRepositoryIssues(owner, repo, keywords, perPage = 10) {
    const client = createGitHubRestClient();
    const cleanTerms = keywords
        .replace(/[^\w\s-]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length > 2)
        .slice(0, 5)
        .join(' ');
    if (!cleanTerms)
        return [];
    try {
        const { data } = await client.get('/search/issues', {
            params: {
                q: `repo:${owner}/${repo} is:issue ${cleanTerms}`,
                per_page: perPage,
            },
        });
        if (!Array.isArray(data.items))
            return [];
        return data.items.filter((i) => !i.pull_request).map(mapIssue);
    }
    catch {
        return [];
    }
}
/**
 * Ranks open GitHub issues (excluding PRs) to surface the best contributor-ready issues.
 */
export async function fetchTopContributorIssues(owner, repo, limit = 10) {
    const all = await fetchRepositoryIssues(owner, repo, 80);
    const openIssues = all.filter((i) => i.state === 'open');
    const scored = openIssues.map((issue) => {
        let score = 0;
        const reasons = [];
        const lowerLabels = issue.labels.map((l) => l.toLowerCase());
        if (lowerLabels.some((l) => l.includes('good first issue') || l.includes('good-first-issue'))) {
            score += 40;
            reasons.push('Good first issue');
        }
        if (lowerLabels.some((l) => l.includes('help wanted') || l.includes('help-wanted'))) {
            score += 30;
            reasons.push('Help wanted');
        }
        if (lowerLabels.some((l) => l.includes('bug'))) {
            score += 15;
            reasons.push('Confirmed bug');
        }
        if (lowerLabels.some((l) => l.includes('doc'))) {
            score += 12;
            reasons.push('Documentation');
        }
        if (issue.comments >= 3) {
            score += Math.min(issue.comments * 2, 16);
            reasons.push(`${issue.comments} comments`);
        }
        if (issue.body.trim().length > 120) {
            score += 10;
        }
        const ageDays = (Date.now() - new Date(issue.updated_at).getTime()) / (1000 * 60 * 60 * 24);
        if (ageDays <= 30) {
            score += 10;
            reasons.push('Recently active');
        }
        else if (ageDays <= 90) {
            score += 5;
        }
        return {
            ...issue,
            score,
            highlightReason: reasons.length > 0 ? reasons.join(' · ') : 'Open repository issue',
        };
    });
    return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}
export async function fetchIssueComments(owner, repo, issueNumber) {
    const client = createGitHubRestClient();
    try {
        const { data } = await client.get(`/repos/${owner}/${repo}/issues/${issueNumber}/comments`, { params: { per_page: 5 } });
        return Array.isArray(data)
            ? data.map((c) => (c.body ?? '').slice(0, 500)).filter(Boolean)
            : [];
    }
    catch {
        return [];
    }
}
