import { getSupabaseClient } from '../config/supabase.js';
import { SCAN_STAGES } from '../config/constants.js';
import { isGeminiConfigured, isScrapingdogConfigured, } from '../config/env.js';
import { fetchRepositoryMetadata, fetchRepositoryReadme, } from '../integrations/github/repository.js';
import { fetchRepositoryIssues } from '../integrations/github/issues.js';
import { fetchRepositoryDiscussions } from '../integrations/github/discussions.js';
import { parseGitHubRepoUrl } from '../utils/url.js';
import { AppError } from '../utils/errors.js';
import { upsertRepositoryRecord } from './repository.service.js';
import { discoverExternalDiscussions } from './discovery.service.js';
import { extractSelectedDiscussions } from './extraction.service.js';
import { extractAndClusterProblems } from './analysis.service.js';
import { verifyProblemAgainstGitHub } from './verification.service.js';
import { computeOpportunityScore } from './scoring.service.js';
const cancelledScans = new Set();
export function isScanCancelled(scanId) {
    return cancelledScans.has(scanId);
}
export async function cancelScan(scanId) {
    const supabase = getSupabaseClient();
    const { data: existing, error } = await supabase
        .from('scans')
        .select('id, status')
        .eq('id', scanId)
        .single();
    if (error || !existing) {
        throw new AppError('Scan not found.', 404, 'SCAN_NOT_FOUND');
    }
    if (existing.status !== 'queued' && existing.status !== 'running') {
        return { status: existing.status };
    }
    cancelledScans.add(scanId);
    await updateScanProgress(scanId, {
        status: 'failed',
        current_stage: 'Cancelled',
        error_message: 'Scan cancelled by user.',
        completed_at: new Date().toISOString(),
    });
    return { status: 'failed' };
}
async function updateScanProgress(scanId, fields) {
    const supabase = getSupabaseClient();
    await supabase.from('scans').update(fields).eq('id', scanId);
}
export async function createAndStartScan(repositoryUrl) {
    if (!isScrapingdogConfigured()) {
        throw new AppError('Scrapingdog API key is not configured. Set SCRAPINGDOG_API_KEY in Backend/.env.', 503, 'SCRAPINGDOG_NOT_CONFIGURED');
    }
    if (!isGeminiConfigured()) {
        throw new AppError('Gemini API key is not configured. Set GEMINI_API_KEY in Backend/.env.', 503, 'GEMINI_NOT_CONFIGURED');
    }
    const parsed = parseGitHubRepoUrl(repositoryUrl);
    if (!parsed) {
        throw new AppError('Invalid GitHub repository URL. Expected https://github.com/owner/repository.', 400, 'INVALID_GITHUB_URL');
    }
    // Step 1-2: Fetch GitHub metadata & save repository
    const repoMeta = await fetchRepositoryMetadata(parsed.owner, parsed.repo);
    const repositoryId = await upsertRepositoryRecord(repoMeta);
    // Step 3: Create queued scan record
    const supabase = getSupabaseClient();
    const { data: scan, error } = await supabase
        .from('scans')
        .insert({
        repository_id: repositoryId,
        status: 'queued',
        current_stage: SCAN_STAGES.INITIALIZING,
        progress: 5,
    })
        .select('id, status')
        .single();
    if (error || !scan) {
        throw new AppError(`Failed to create scan record: ${error?.message ?? 'unknown error'}`, 500, 'DB_WRITE_ERROR');
    }
    // Run background pipeline without blocking HTTP response
    void runScanPipeline(scan.id, repositoryId, repoMeta).catch((err) => {
        console.error(`[Scan ${scan.id}] Unhandled pipeline error:`, err);
    });
    return {
        scanId: scan.id,
        status: 'queued',
    };
}
async function runScanPipeline(scanId, repositoryId, repoMeta) {
    const supabase = getSupabaseClient();
    const warnings = [];
    try {
        await updateScanProgress(scanId, {
            status: 'running',
            current_stage: SCAN_STAGES.FETCHING_METADATA,
            progress: 12,
            started_at: new Date().toISOString(),
        });
        const readmeExcerpt = await fetchRepositoryReadme(repoMeta.owner, repoMeta.name);
        // Step 4-5: Generate Google queries & search via Scrapingdog
        await updateScanProgress(scanId, {
            current_stage: SCAN_STAGES.DISCOVERING_DISCUSSIONS,
            progress: 25,
        });
        const discovery = await discoverExternalDiscussions(repoMeta);
        if (isScanCancelled(scanId))
            return;
        warnings.push(...discovery.warnings);
        const searchResultIdByUrl = new Map();
        if (discovery.allResults.length > 0) {
            const { data: insertedSearchResults } = await supabase
                .from('search_results')
                .insert(discovery.allResults.map((r) => ({
                scan_id: scanId,
                title: r.title,
                url: r.url,
                normalized_url: r.normalizedUrl,
                source_platform: r.sourcePlatform,
                snippet: r.snippet ?? null,
                discovery_query: r.discoveryQuery,
                result_type: r.resultType,
                published_at: r.publishedAt ?? null,
            })))
                .select('id, normalized_url');
            if (Array.isArray(insertedSearchResults)) {
                for (const row of insertedSearchResults) {
                    searchResultIdByUrl.set(row.normalized_url, row.id);
                }
            }
        }
        await updateScanProgress(scanId, {
            total_search_results: discovery.allResults.length,
            progress: 38,
            warnings,
        });
        // Step 6: Scrape selected external pages
        await updateScanProgress(scanId, {
            current_stage: SCAN_STAGES.EXTRACTING_CONTENT,
            progress: 48,
        });
        const extraction = await extractSelectedDiscussions(discovery.selectedForScraping, searchResultIdByUrl);
        if (isScanCancelled(scanId))
            return;
        warnings.push(...extraction.warnings);
        const externalPostIds = [];
        if (extraction.posts.length > 0) {
            const { data: insertedPosts } = await supabase
                .from('external_posts')
                .insert(extraction.posts.map((p) => ({
                scan_id: scanId,
                search_result_id: p.searchResultId ?? null,
                title: p.title,
                url: p.url,
                source_platform: p.sourcePlatform,
                extracted_content: p.extractedContent,
                author: p.author ?? null,
                published_at: p.publishedAt ?? null,
                extraction_status: p.extractionStatus,
                extraction_error: p.extractionError ?? null,
                content_hash: p.contentHash ?? null,
            })))
                .select('id');
            if (Array.isArray(insertedPosts)) {
                for (const row of insertedPosts) {
                    externalPostIds.push(row.id);
                }
            }
        }
        const successfulExtractions = extraction.posts.filter((p) => p.extractionStatus === 'success' || p.extractionStatus === 'partial').length;
        await updateScanProgress(scanId, {
            extracted_discussions: successfulExtractions,
            progress: 62,
            warnings,
        });
        // Step 7-8: Extract & cluster problems with Gemini
        await updateScanProgress(scanId, {
            current_stage: SCAN_STAGES.IDENTIFYING_PROBLEMS,
            progress: 72,
        });
        const clusteredProblems = await extractAndClusterProblems(repoMeta, readmeExcerpt, extraction.posts);
        if (isScanCancelled(scanId))
            return;
        // Step 9: Fetch GitHub issues & discussions
        await updateScanProgress(scanId, {
            current_stage: SCAN_STAGES.CHECKING_GITHUB,
            progress: 82,
        });
        const [githubIssues, githubDiscussions] = await Promise.all([
            fetchRepositoryIssues(repoMeta.owner, repoMeta.name),
            fetchRepositoryDiscussions(repoMeta.owner, repoMeta.name),
        ]);
        // Step 10-11: Verify, score, and persist opportunities
        await updateScanProgress(scanId, {
            current_stage: SCAN_STAGES.GENERATING_OPPORTUNITIES,
            progress: 90,
        });
        let totalMatchesFound = 0;
        for (const cluster of clusteredProblems) {
            if (isScanCancelled(scanId))
                return;
            const verification = await verifyProblemAgainstGitHub(repoMeta.owner, repoMeta.name, cluster, githubIssues, githubDiscussions);
            const uniquePlatforms = new Set(cluster.evidenceItems
                .map((e) => extraction.posts[e.postIndex]?.sourcePlatform)
                .filter(Boolean)).size;
            const fullExtractionCount = cluster.evidenceItems.filter((e) => extraction.posts[e.postIndex]?.extractionStatus === 'success').length;
            const maxGitHubMatchScore = verification.matches.reduce((max, m) => Math.max(max, m.matchScore), 0);
            const score = computeOpportunityScore({
                evidenceCount: cluster.evidenceItems.length,
                uniquePlatforms: Math.max(1, uniquePlatforms),
                confidence: cluster.confidence,
                fullExtractionCount,
                status: verification.status,
                maxGitHubMatchScore,
                category: cluster.category,
                reproductionStepsCount: cluster.reproductionSteps.length,
                hasTechnicalContext: cluster.technicalContext.trim().length > 20,
                hasAffectedVersions: cluster.affectedVersions.length > 0,
                hasTechnologies: cluster.relevantTechnologies.length > 0,
                difficulty: cluster.difficulty,
            });
            const { data: insertedProblem } = await supabase
                .from('problems')
                .insert({
                scan_id: scanId,
                repository_id: repositoryId,
                title: cluster.title,
                description: cluster.description,
                category: cluster.category,
                technical_context: cluster.technicalContext,
                possible_cause: cluster.possibleCause,
                affected_functionality: cluster.affectedFunctionality,
                reproduction_steps: cluster.reproductionSteps,
                affected_versions: cluster.affectedVersions,
                relevant_technologies: cluster.relevantTechnologies,
                suggested_investigation_steps: cluster.suggestedInvestigationSteps,
                suggested_technical_direction: cluster.suggestedTechnicalDirection,
                relevant_skills: cluster.relevantSkills,
                status: verification.status,
                difficulty: cluster.difficulty,
                confidence: cluster.confidence,
                evidence_strength: score.evidenceStrength,
                relevance_score: score.relevanceScore,
                score_explanation: score.scoreExplanation,
            })
                .select('id')
                .single();
            if (!insertedProblem)
                continue;
            const problemId = insertedProblem.id;
            // Insert evidence links
            const evidenceRows = cluster.evidenceItems
                .map((e) => {
                const postId = externalPostIds[e.postIndex];
                if (!postId)
                    return null;
                return {
                    problem_id: problemId,
                    external_post_id: postId,
                    evidence_excerpt: e.excerpt,
                    relevance: e.relevance,
                };
            })
                .filter((r) => r !== null);
            if (evidenceRows.length > 0) {
                await supabase.from('problem_evidence').insert(evidenceRows);
            }
            // Insert GitHub match records
            if (verification.matches.length > 0) {
                totalMatchesFound += verification.matches.length;
                await supabase.from('github_matches').insert(verification.matches.map((m) => ({
                    problem_id: problemId,
                    github_issue_number: m.issueNumber,
                    github_issue_url: m.issueUrl,
                    github_issue_title: m.issueTitle,
                    github_issue_state: m.issueState,
                    match_type: m.matchType,
                    match_score: m.matchScore,
                    match_reason: m.matchReason,
                })));
            }
        }
        // Step 12: Complete scan
        const finalStatus = warnings.length > 0 && successfulExtractions === 0 && clusteredProblems.length === 0
            ? 'failed'
            : warnings.length > 0
                ? 'partially_completed'
                : 'completed';
        await updateScanProgress(scanId, {
            status: finalStatus,
            current_stage: SCAN_STAGES.COMPLETED,
            progress: 100,
            problems_found: clusteredProblems.length,
            github_matches_found: totalMatchesFound,
            warnings,
            completed_at: new Date().toISOString(),
            error_message: finalStatus === 'failed'
                ? 'No usable external discussions could be extracted for this repository.'
                : null,
        });
    }
    catch (err) {
        const message = err instanceof Error ? err.message : 'Scan pipeline failed.';
        await updateScanProgress(scanId, {
            status: 'failed',
            current_stage: 'Failed',
            error_message: message,
            warnings,
            completed_at: new Date().toISOString(),
        });
    }
}
