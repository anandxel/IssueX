import dotenv from 'dotenv';
import path from 'node:path';
// Load Backend/.env first, then fallback to root .env if present
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '..', '.env') });
export const env = {
    port: Number(process.env.PORT) || 5000,
    nodeEnv: process.env.NODE_ENV || 'development',
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
    supabaseUrl: process.env.SUPABASE_URL?.trim() || '',
    supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '',
    githubToken: process.env.GITHUB_TOKEN?.trim() || '',
    scrapingdogApiKey: process.env.SCRAPINGDOG_API_KEY?.trim() || '',
    geminiApiKey: process.env.GEMINI_API_KEY?.trim() || '',
    geminiModel: process.env.GEMINI_MODEL?.trim() || 'gemini-3.8-flash',
    workspaceSecret: process.env.WORKSPACE_SECRET?.trim() || '',
};
export function isSupabaseConfigured() {
    return Boolean(env.supabaseUrl && env.supabaseServiceRoleKey);
}
export function isScrapingdogConfigured() {
    return Boolean(env.scrapingdogApiKey);
}
export function isGeminiConfigured() {
    return Boolean(env.geminiApiKey);
}
export function isGitHubTokenConfigured() {
    return Boolean(env.githubToken);
}
