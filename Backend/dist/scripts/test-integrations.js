import { isGeminiConfigured, isScrapingdogConfigured, isSupabaseConfigured, } from '../config/env.js';
import { checkGitHubHealth } from '../integrations/github/github.client.js';
import { fetchRepositoryMetadata, fetchRepositoryReadme, } from '../integrations/github/repository.js';
import { fetchRepositoryIssues } from '../integrations/github/issues.js';
import { searchGoogleViaScrapingdog } from '../integrations/scrapingdog/google-search.js';
import { scrapeExternalPage } from '../integrations/scrapingdog/web-scraper.js';
import { generateStructuredJson } from '../integrations/gemini/gemini.client.js';
import { getSupabaseClient } from '../config/supabase.js';
async function main() {
    console.log('=== IssueX Integration Diagnostics ===\n');
    // 1. GitHub
    console.log('1. GitHub API:');
    const ghHealth = await checkGitHubHealth();
    console.log('  Health:', ghHealth);
    const repo = await fetchRepositoryMetadata('facebook', 'react');
    console.log('  Sample Repo:', repo.full_name, '| Stars:', repo.stars);
    const readme = await fetchRepositoryReadme('facebook', 'react');
    console.log('  README length:', readme.length);
    const issues = await fetchRepositoryIssues('facebook', 'react', 5);
    console.log('  Issues fetched (excluding PRs):', issues.length);
    // 2. Supabase
    console.log('\n2. Supabase:');
    if (!isSupabaseConfigured()) {
        console.log('  SKIPPED — SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY not configured.');
    }
    else {
        const supabase = getSupabaseClient();
        const { error } = await supabase.from('repositories').select('id').limit(1);
        console.log('  Connection:', error ? `ERROR: ${error.message}` : 'OK');
    }
    // 3. Scrapingdog
    console.log('\n3. Scrapingdog:');
    if (!isScrapingdogConfigured()) {
        console.log('  SKIPPED — SCRAPINGDOG_API_KEY not configured.');
    }
    else {
        const results = await searchGoogleViaScrapingdog('"Rocket.Chat" reverse proxy error');
        console.log('  Google Search results:', results.length);
        if (results[0]) {
            const scraped = await scrapeExternalPage(results[0].url, results[0].title);
            console.log('  Web Scrape status:', scraped.extractionStatus, '| length:', scraped.extractedContent?.length ?? 0);
        }
    }
    // 4. Gemini
    console.log('\n4. Gemini AI:');
    if (!isGeminiConfigured()) {
        console.log('  SKIPPED — GEMINI_API_KEY not configured.');
    }
    else {
        const json = await generateStructuredJson('Return JSON: {"ok": true, "note": "Gemini connectivity verified"}');
        console.log('  Structured JSON:', json);
    }
    console.log('\n=== Diagnostics Complete ===');
}
main().catch((err) => {
    console.error('Diagnostic failed:', err);
    process.exit(1);
});
