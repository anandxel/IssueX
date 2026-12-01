import { z } from 'zod';
import { generateStructuredJson } from '../integrations/gemini/gemini.client.js';
import { buildClusteringPrompt, buildProblemExtractionPrompt, } from '../integrations/gemini/prompts.js';
const ExtractionResponseSchema = z.object({
    problems: z
        .array(z.object({
        post_index: z.number().int().nonnegative(),
        title: z.string().min(3),
        description: z.string().min(5),
        category: z
            .enum([
            'bug',
            'documentation',
            'feature_request',
            'performance',
            'installation',
            'other',
        ])
            .default('other'),
        technical_context: z.string().optional().default(''),
        possible_cause: z.string().optional().default('Hypothesis not yet established.'),
        affected_functionality: z.string().optional().default('General'),
        evidence_excerpt: z.string().optional().default(''),
        reproduction_steps: z.array(z.string()).optional().default([]),
        affected_versions: z.array(z.string()).optional().default([]),
        relevant_technologies: z.array(z.string()).optional().default([]),
        confidence: z.number().min(0).max(1).optional().default(0.65),
    }))
        .default([]),
});
const ClusteringResponseSchema = z.object({
    clusters: z
        .array(z.object({
        title: z.string().min(3),
        description: z.string().min(5),
        category: z
            .enum([
            'bug',
            'documentation',
            'feature_request',
            'performance',
            'installation',
            'other',
        ])
            .default('other'),
        technical_context: z.string().optional().default(''),
        possible_cause: z.string().optional().default('Hypothesis not yet established.'),
        affected_functionality: z.string().optional().default('General'),
        reproduction_steps: z.array(z.string()).optional().default([]),
        affected_versions: z.array(z.string()).optional().default([]),
        relevant_technologies: z.array(z.string()).optional().default([]),
        suggested_investigation_steps: z.array(z.string()).optional().default([]),
        suggested_technical_direction: z.string().optional().default(''),
        relevant_skills: z.array(z.string()).optional().default([]),
        difficulty: z.enum(['Easy', 'Medium', 'Advanced']).optional().default('Medium'),
        confidence: z.number().min(0).max(1).optional().default(0.7),
        candidate_indices: z.array(z.number().int().nonnegative()).min(1),
    }))
        .default([]),
});
export async function extractAndClusterProblems(repo, readmeExcerpt, posts) {
    const usablePosts = posts
        .map((post, originalIndex) => ({ post, originalIndex }))
        .filter(({ post }) => (post.extractionStatus === 'success' || post.extractionStatus === 'partial') &&
        Boolean(post.extractedContent));
    if (usablePosts.length === 0) {
        return [];
    }
    // Batch posts in groups of up to 4 to keep token sizes safe and avoid per-comment calls
    const candidates = [];
    const batchSize = 4;
    for (let i = 0; i < usablePosts.length; i += batchSize) {
        const slice = usablePosts.slice(i, i + batchSize);
        const prompt = buildProblemExtractionPrompt(repo, readmeExcerpt, slice.map((s) => s.post));
        let raw;
        try {
            raw = await generateStructuredJson(prompt);
        }
        catch (err) {
            console.warn('[IssueX Analysis] Batch extraction skipped due to Gemini error:', err);
            continue;
        }
        const parsed = ExtractionResponseSchema.safeParse(raw);
        if (!parsed.success)
            continue;
        for (const p of parsed.data.problems) {
            const matchedSlice = slice[p.post_index];
            if (!matchedSlice)
                continue;
            candidates.push({
                title: p.title,
                description: p.description,
                category: p.category,
                technicalContext: p.technical_context,
                possibleCause: p.possible_cause,
                affectedFunctionality: p.affected_functionality,
                evidenceExcerpt: p.evidence_excerpt ||
                    (matchedSlice.post.extractedContent ?? '').slice(0, 240),
                reproductionSteps: p.reproduction_steps,
                affectedVersions: p.affected_versions,
                relevantTechnologies: p.relevant_technologies,
                confidence: p.confidence,
                sourceUrl: matchedSlice.post.url,
                sourcePostIndex: matchedSlice.originalIndex,
            });
        }
    }
    if (candidates.length === 0) {
        return [];
    }
    // Cluster duplicate problems across discussions
    const clusterPrompt = buildClusteringPrompt(repo, candidates.map((c, idx) => ({
        index: idx,
        title: c.title,
        description: c.description,
        category: c.category,
        technicalContext: c.technicalContext,
        evidenceExcerpt: c.evidenceExcerpt,
        postIndex: c.sourcePostIndex,
    })));
    const rawClusters = await generateStructuredJson(clusterPrompt);
    const parsedClusters = ClusteringResponseSchema.safeParse(rawClusters);
    if (!parsedClusters.success || parsedClusters.data.clusters.length === 0) {
        // Graceful fallback: 1-to-1 conversion if clustering schema failed
        return candidates.map((c) => ({
            title: c.title,
            description: c.description,
            category: c.category,
            technicalContext: c.technicalContext,
            possibleCause: c.possibleCause,
            affectedFunctionality: c.affectedFunctionality,
            reproductionSteps: c.reproductionSteps,
            affectedVersions: c.affectedVersions,
            relevantTechnologies: c.relevantTechnologies,
            suggestedInvestigationSteps: [
                'Review the linked external discussion and verify against recent repository releases.',
            ],
            suggestedTechnicalDirection: 'Check related modules and error handling paths in the repository.',
            relevantSkills: repo.language ? [repo.language] : ['Debugging'],
            difficulty: 'Medium',
            confidence: c.confidence,
            evidenceItems: [
                {
                    postIndex: c.sourcePostIndex,
                    excerpt: c.evidenceExcerpt,
                    relevance: c.confidence,
                },
            ],
        }));
    }
    return parsedClusters.data.clusters.map((cluster) => {
        const evidenceByPost = new Map();
        for (const candIdx of cluster.candidate_indices) {
            const cand = candidates[candIdx];
            if (!cand)
                continue;
            if (!evidenceByPost.has(cand.sourcePostIndex)) {
                evidenceByPost.set(cand.sourcePostIndex, {
                    postIndex: cand.sourcePostIndex,
                    excerpt: cand.evidenceExcerpt,
                    relevance: cand.confidence,
                });
            }
        }
        return {
            title: cluster.title,
            description: cluster.description,
            category: cluster.category,
            technicalContext: cluster.technical_context,
            possibleCause: cluster.possible_cause,
            affectedFunctionality: cluster.affected_functionality,
            reproductionSteps: cluster.reproduction_steps,
            affectedVersions: cluster.affected_versions,
            relevantTechnologies: cluster.relevant_technologies,
            suggestedInvestigationSteps: cluster.suggested_investigation_steps,
            suggestedTechnicalDirection: cluster.suggested_technical_direction,
            relevantSkills: cluster.relevant_skills,
            difficulty: cluster.difficulty,
            confidence: cluster.confidence,
            evidenceItems: [...evidenceByPost.values()],
        };
    });
}
