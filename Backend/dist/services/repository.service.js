import { getSupabaseClient } from '../config/supabase.js';
import { fetchRepositoryMetadata } from '../integrations/github/repository.js';
import { parseGitHubRepoUrl } from '../utils/url.js';
import { AppError } from '../utils/errors.js';
export async function validateAndFetchRepository(repositoryUrl) {
    const parsed = parseGitHubRepoUrl(repositoryUrl);
    if (!parsed) {
        throw new AppError('Invalid GitHub repository URL. Expected https://github.com/owner/repository.', 400, 'INVALID_GITHUB_URL');
    }
    return fetchRepositoryMetadata(parsed.owner, parsed.repo);
}
export async function upsertRepositoryRecord(meta) {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
        .from('repositories')
        .upsert({
        owner: meta.owner,
        name: meta.name,
        full_name: meta.full_name,
        github_url: meta.github_url,
        description: meta.description,
        language: meta.language,
        stars: meta.stars,
        forks: meta.forks,
        metadata: {
            open_issues_count: meta.open_issues_count,
            topics: meta.topics,
            default_branch: meta.default_branch,
            github_created_at: meta.created_at,
            github_updated_at: meta.updated_at,
        },
        updated_at: new Date().toISOString(),
    }, { onConflict: 'full_name' })
        .select('id')
        .single();
    if (error || !data) {
        throw new AppError(`Failed to save repository record: ${error?.message ?? 'unknown error'}`, 500, 'DB_WRITE_ERROR');
    }
    return data.id;
}
