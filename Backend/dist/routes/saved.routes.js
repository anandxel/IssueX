import { Router } from 'express';
import { z } from 'zod';
import { getSupabaseClient } from '../config/supabase.js';
import { AppError } from '../utils/errors.js';
const router = Router();
const SaveOpportunitySchema = z.object({
    problemId: z.string().uuid('problemId must be a valid UUID'),
});
router.get('/', async (req, res, next) => {
    try {
        const supabase = getSupabaseClient();
        const workspaceId = req.workspaceId ?? 'anonymous-default';
        const { data, error } = await supabase
            .from('saved_opportunities')
            .select(`
        id,
        workspace_id,
        problem_id,
        created_at,
        problems:problem_id (
          *,
          repositories:repository_id (id, owner, name, full_name, github_url, language),
          problem_evidence (
            id,
            evidence_excerpt,
            external_posts:external_post_id (id, title, url, source_platform, published_at, extraction_status)
          ),
          github_matches (*)
        )
      `)
            .eq('workspace_id', workspaceId)
            .order('created_at', { ascending: false });
        if (error) {
            throw new AppError(error.message, 500, 'DB_READ_ERROR');
        }
        res.json({ saved: data ?? [] });
    }
    catch (err) {
        next(err);
    }
});
router.post('/', async (req, res, next) => {
    try {
        const supabase = getSupabaseClient();
        const workspaceId = req.workspaceId ?? 'anonymous-default';
        const { problemId } = SaveOpportunitySchema.parse(req.body);
        const { data, error } = await supabase
            .from('saved_opportunities')
            .upsert({
            workspace_id: workspaceId,
            problem_id: problemId,
        }, { onConflict: 'workspace_id,problem_id' })
            .select('id, workspace_id, problem_id, created_at')
            .single();
        if (error) {
            throw new AppError(error.message, 500, 'DB_WRITE_ERROR');
        }
        res.status(201).json({ saved: data });
    }
    catch (err) {
        next(err);
    }
});
router.delete('/:id', async (req, res, next) => {
    try {
        const supabase = getSupabaseClient();
        const workspaceId = req.workspaceId ?? 'anonymous-default';
        const targetId = req.params.id;
        // Support deleting by either saved_opportunities.id or problem_id for convenience
        const { error } = await supabase
            .from('saved_opportunities')
            .delete()
            .eq('workspace_id', workspaceId)
            .or(`id.eq.${targetId},problem_id.eq.${targetId}`);
        if (error) {
            throw new AppError(error.message, 500, 'DB_WRITE_ERROR');
        }
        res.json({ removed: true });
    }
    catch (err) {
        next(err);
    }
});
export default router;
