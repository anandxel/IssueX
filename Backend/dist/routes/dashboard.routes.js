import { Router } from 'express';
import { getSupabaseClient } from '../config/supabase.js';
import { isSupabaseConfigured } from '../config/env.js';
const router = Router();
router.get('/summary', async (_req, res, next) => {
    try {
        if (!isSupabaseConfigured()) {
            res.status(503).json({
                error: {
                    code: 'SUPABASE_NOT_CONFIGURED',
                    message: 'Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Backend/.env.',
                },
            });
            return;
        }
        const supabase = getSupabaseClient();
        const [reposRes, oppsRes, postsRes, verifiedRes] = await Promise.all([
            supabase.from('repositories').select('id', { count: 'exact', head: true }),
            supabase.from('problems').select('id', { count: 'exact', head: true }),
            supabase
                .from('external_posts')
                .select('id', { count: 'exact', head: true })
                .in('extraction_status', ['success', 'partial']),
            supabase
                .from('problems')
                .select('id', { count: 'exact', head: true })
                .in('status', ['Potentially untracked', 'Already tracked']),
        ]);
        res.json({
            summary: {
                repositoriesExplored: reposRes.count ?? 0,
                potentialOpportunities: oppsRes.count ?? 0,
                externalDiscussions: postsRes.count ?? 0,
                problemsVerified: verifiedRes.count ?? 0,
            },
        });
    }
    catch (err) {
        next(err);
    }
});
router.get('/recent-scans', async (_req, res, next) => {
    try {
        if (!isSupabaseConfigured()) {
            res.status(503).json({
                error: {
                    code: 'SUPABASE_NOT_CONFIGURED',
                    message: 'Supabase is not configured.',
                },
            });
            return;
        }
        const supabase = getSupabaseClient();
        const { data: scans, error } = await supabase
            .from('scans')
            .select(`
        id,
        status,
        current_stage,
        progress,
        total_search_results,
        extracted_discussions,
        problems_found,
        github_matches_found,
        started_at,
        completed_at,
        created_at,
        repositories:repository_id (id, owner, name, full_name, github_url, language, stars)
      `)
            .order('created_at', { ascending: false })
            .limit(50);
        if (error)
            throw error;
        res.json({ scans: scans ?? [] });
    }
    catch (err) {
        next(err);
    }
});
export default router;
