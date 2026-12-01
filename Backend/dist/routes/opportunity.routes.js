import { Router } from 'express';
import { getSupabaseClient } from '../config/supabase.js';
import { generateContributionPlan, generateGitHubIssueDraft, } from '../services/contribution.service.js';
import { AppError } from '../utils/errors.js';
const router = Router();
router.get('/', async (req, res, next) => {
    try {
        const supabase = getSupabaseClient();
        const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
        const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
        const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
        const difficulty = typeof req.query.difficulty === 'string' ? req.query.difficulty.trim() : '';
        const repository = typeof req.query.repository === 'string' ? req.query.repository.trim() : '';
        const sort = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'relevance';
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
        const offset = (page - 1) * limit;
        let query = supabase
            .from('problems')
            .select(`
        *,
        repositories:repository_id (id, owner, name, full_name, github_url, language),
        problem_evidence (
          id,
          evidence_excerpt,
          external_posts:external_post_id (id, title, url, source_platform, published_at, extraction_status)
        ),
        github_matches (*)
      `, { count: 'exact' });
        if (category && category !== 'all')
            query = query.eq('category', category);
        if (status && status !== 'all')
            query = query.eq('status', status);
        if (difficulty && difficulty !== 'all')
            query = query.eq('difficulty', difficulty);
        if (search) {
            query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
        }
        if (sort === 'newest') {
            query = query.order('created_at', { ascending: false });
        }
        else if (sort === 'confidence') {
            query = query.order('confidence', { ascending: false });
        }
        else {
            query = query.order('relevance_score', { ascending: false });
        }
        query = query.range(offset, offset + limit - 1);
        const { data, count, error } = await query;
        if (error) {
            throw new AppError(error.message, 500, 'DB_READ_ERROR');
        }
        let items = data ?? [];
        if (repository) {
            const repoLower = repository.toLowerCase();
            items = items.filter((item) => {
                const repoObj = item.repositories;
                return (repoObj?.full_name?.toLowerCase().includes(repoLower) ||
                    repoObj?.name?.toLowerCase().includes(repoLower));
            });
        }
        res.json({
            opportunities: items,
            pagination: {
                page,
                limit,
                total: count ?? items.length,
            },
        });
    }
    catch (err) {
        next(err);
    }
});
router.get('/:id', async (req, res, next) => {
    try {
        const supabase = getSupabaseClient();
        const { data: opportunity, error } = await supabase
            .from('problems')
            .select(`
        *,
        repositories:repository_id (*),
        scans:scan_id (id, status, created_at, completed_at),
        problem_evidence (
          id,
          evidence_excerpt,
          relevance,
          external_posts:external_post_id (
            id,
            title,
            url,
            source_platform,
            extracted_content,
            author,
            published_at,
            extraction_status,
            extraction_error
          )
        ),
        github_matches (*)
      `)
            .eq('id', req.params.id)
            .single();
        if (error || !opportunity) {
            throw new AppError('Opportunity not found.', 404, 'OPPORTUNITY_NOT_FOUND');
        }
        res.json({ opportunity });
    }
    catch (err) {
        next(err);
    }
});
router.post('/:id/draft', async (req, res, next) => {
    try {
        const result = await generateGitHubIssueDraft(req.params.id);
        res.json(result);
    }
    catch (err) {
        next(err);
    }
});
router.post('/:id/contribution-plan', async (req, res, next) => {
    try {
        const result = await generateContributionPlan(req.params.id);
        res.json(result);
    }
    catch (err) {
        next(err);
    }
});
export default router;
