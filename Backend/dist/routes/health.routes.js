import { Router } from 'express';
import { env, isGeminiConfigured, isScrapingdogConfigured, isSupabaseConfigured, } from '../config/env.js';
import { getSupabaseClient } from '../config/supabase.js';
import { checkGitHubHealth } from '../integrations/github/github.client.js';
const router = Router();
router.get('/', async (_req, res) => {
    const github = await checkGitHubHealth();
    let supabaseStatus = {
        configured: isSupabaseConfigured(),
        ok: false,
        message: 'Not configured',
    };
    if (isSupabaseConfigured()) {
        try {
            const supabase = getSupabaseClient();
            const { error } = await supabase.from('repositories').select('id').limit(1);
            supabaseStatus = {
                configured: true,
                ok: !error,
                message: error ? error.message : 'Connected',
            };
        }
        catch (err) {
            supabaseStatus = {
                configured: true,
                ok: false,
                message: err instanceof Error ? err.message : 'Connection failed',
            };
        }
    }
    const scrapingdogStatus = {
        configured: isScrapingdogConfigured(),
        ok: isScrapingdogConfigured(),
        message: isScrapingdogConfigured()
            ? 'API key configured'
            : 'SCRAPINGDOG_API_KEY not set',
    };
    const geminiStatus = {
        configured: isGeminiConfigured(),
        ok: isGeminiConfigured(),
        model: env.geminiModel,
        message: isGeminiConfigured()
            ? `API key configured (${env.geminiModel})`
            : 'GEMINI_API_KEY not set',
    };
    const allReady = supabaseStatus.ok &&
        github.ok &&
        scrapingdogStatus.ok &&
        geminiStatus.ok;
    res.status(allReady ? 200 : 200).json({
        status: allReady ? 'ok' : 'degraded',
        timestamp: new Date().toISOString(),
        integrations: {
            supabase: supabaseStatus,
            github,
            scrapingdog: scrapingdogStatus,
            gemini: geminiStatus,
        },
    });
});
export default router;
