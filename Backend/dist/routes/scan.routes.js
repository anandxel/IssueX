import { Router } from 'express';
import { z } from 'zod';
import { getSupabaseClient } from '../config/supabase.js';
import { cancelScan, createAndStartScan } from '../services/scan.service.js';
import { AppError } from '../utils/errors.js';
const router = Router();
const CreateScanSchema = z.object({
    repositoryUrl: z.string().min(1, 'repositoryUrl is required'),
});
router.post('/', async (req, res, next) => {
    try {
        const { repositoryUrl } = CreateScanSchema.parse(req.body);
        const result = await createAndStartScan(repositoryUrl);
        res.status(202).json(result);
    }
    catch (err) {
        next(err);
    }
});
router.post('/:id/cancel', async (req, res, next) => {
    try {
        const result = await cancelScan(req.params.id);
        res.json(result);
    }
    catch (err) {
        next(err);
    }
});
router.get('/:id', async (req, res, next) => {
    try {
        const supabase = getSupabaseClient();
        const { data: scan, error } = await supabase
            .from('scans')
            .select(`
        *,
        repositories:repository_id (*)
      `)
            .eq('id', req.params.id)
            .single();
        if (error || !scan) {
            throw new AppError('Scan not found.', 404, 'SCAN_NOT_FOUND');
        }
        res.json({ scan });
    }
    catch (err) {
        next(err);
    }
});
router.get('/:id/results', async (req, res, next) => {
    try {
        const supabase = getSupabaseClient();
        const { data: scan, error: scanError } = await supabase
            .from('scans')
            .select(`
        *,
        repositories:repository_id (*)
      `)
            .eq('id', req.params.id)
            .single();
        if (scanError || !scan) {
            throw new AppError('Scan not found.', 404, 'SCAN_NOT_FOUND');
        }
        const { data: problems } = await supabase
            .from('problems')
            .select(`
        *,
        problem_evidence (
          id,
          evidence_excerpt,
          relevance,
          external_posts:external_post_id (
            id,
            title,
            url,
            source_platform,
            published_at,
            extraction_status
          )
        ),
        github_matches (*)
      `)
            .eq('scan_id', req.params.id)
            .order('relevance_score', { ascending: false });
        const { data: externalPosts } = await supabase
            .from('external_posts')
            .select('id, title, url, source_platform, extraction_status, extraction_error, created_at')
            .eq('scan_id', req.params.id);
        res.json({
            scan,
            opportunities: problems ?? [],
            externalPosts: externalPosts ?? [],
        });
    }
    catch (err) {
        next(err);
    }
});
router.get('/:id/opportunities', async (req, res, next) => {
    try {
        const supabase = getSupabaseClient();
        const { data: problems, error } = await supabase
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
      `)
            .eq('scan_id', req.params.id)
            .order('relevance_score', { ascending: false });
        if (error) {
            throw new AppError(error.message, 500, 'DB_READ_ERROR');
        }
        res.json({ opportunities: problems ?? [] });
    }
    catch (err) {
        next(err);
    }
});
export default router;
