import { Router } from 'express';
import { z } from 'zod';
import { isSupabaseConfigured } from '../config/env.js';
import { getSupabaseClient } from '../config/supabase.js';
import { fetchRepositoryMetadata } from '../integrations/github/repository.js';
import { fetchTopContributorIssues } from '../integrations/github/issues.js';
import { validateAndFetchRepository } from '../services/repository.service.js';
const router = Router();
const ValidateRepoSchema = z.object({
    repositoryUrl: z.string().min(1, 'repositoryUrl is required'),
});
const TECH_STACK_CATALOG = [
    {
        full_name: 'RocketChat/Rocket.Chat',
        name: 'Rocket.Chat',
        owner: 'RocketChat',
        github_url: 'https://github.com/RocketChat/Rocket.Chat',
        language: 'TypeScript',
        stacks: ['TypeScript', 'JavaScript', 'React', 'Docker / Self-hosted'],
        description: 'Open-source communications platform with active self-hosting and proxy deployment discussions.',
    },
    {
        full_name: 'appwrite/appwrite',
        name: 'Appwrite',
        owner: 'appwrite',
        github_url: 'https://github.com/appwrite/appwrite',
        language: 'TypeScript',
        stacks: ['TypeScript', 'Docker / Self-hosted'],
        description: 'Backend-as-a-service platform with community questions around SDKs and Docker setups.',
    },
    {
        full_name: 'calcom/cal.com',
        name: 'Cal.com',
        owner: 'calcom',
        github_url: 'https://github.com/calcom/cal.com',
        language: 'TypeScript',
        stacks: ['TypeScript', 'React'],
        description: 'Scheduling infrastructure where self-hosters surface timezone, OAuth, and deployment edge cases.',
    },
    {
        full_name: 'langchain-ai/langchain',
        name: 'LangChain',
        owner: 'langchain-ai',
        github_url: 'https://github.com/langchain-ai/langchain',
        language: 'Python',
        stacks: ['Python', 'AI / LLM'],
        description: 'LLM application framework with fast-moving APIs and recurring schema documentation questions.',
    },
    {
        full_name: 'n8n-io/n8n',
        name: 'n8n',
        owner: 'n8n-io',
        github_url: 'https://github.com/n8n-io/n8n',
        language: 'TypeScript',
        stacks: ['TypeScript', 'Docker / Self-hosted', 'AI / LLM'],
        description: 'Workflow automation platform with webhook, Docker, and node integration discussions.',
    },
    {
        full_name: 'vitejs/vite',
        name: 'Vite',
        owner: 'vitejs',
        github_url: 'https://github.com/vitejs/vite',
        language: 'TypeScript',
        stacks: ['TypeScript', 'JavaScript', 'React'],
        description: 'Frontend build tool with discussions around HMR, SSR, and plugin compatibility.',
    },
    {
        full_name: 'vercel/next.js',
        name: 'Next.js',
        owner: 'vercel',
        github_url: 'https://github.com/vercel/next.js',
        language: 'JavaScript',
        stacks: ['JavaScript', 'TypeScript', 'React'],
        description: 'Full-stack React framework with frequent App Router, caching, and deployment discussions.',
    },
    {
        full_name: 'grafana/grafana',
        name: 'Grafana',
        owner: 'grafana',
        github_url: 'https://github.com/grafana/grafana',
        language: 'Go',
        stacks: ['Go', 'TypeScript', 'Docker / Self-hosted'],
        description: 'Observability platform with alerting, datasource, and plugin configuration discussions.',
    },
    {
        full_name: 'caddyserver/caddy',
        name: 'Caddy',
        owner: 'caddyserver',
        github_url: 'https://github.com/caddyserver/caddy',
        language: 'Go',
        stacks: ['Go', 'Docker / Self-hosted'],
        description: 'Extensible web server and reverse proxy with automatic HTTPS and config discussions.',
    },
    {
        full_name: 'astral-sh/ruff',
        name: 'Ruff',
        owner: 'astral-sh',
        github_url: 'https://github.com/astral-sh/ruff',
        language: 'Rust',
        stacks: ['Rust', 'Python'],
        description: 'Fast Python linter and formatter written in Rust with active rule and editor integration threads.',
    },
    {
        full_name: 'ollama/ollama',
        name: 'Ollama',
        owner: 'ollama',
        github_url: 'https://github.com/ollama/ollama',
        language: 'Go',
        stacks: ['Go', 'AI / LLM', 'Docker / Self-hosted'],
        description: 'Local LLM runner with frequent GPU, model quantization, and API compatibility discussions.',
    },
    {
        full_name: 'supabase/supabase',
        name: 'Supabase',
        owner: 'supabase',
        github_url: 'https://github.com/supabase/supabase',
        language: 'TypeScript',
        stacks: ['TypeScript', 'React', 'Docker / Self-hosted'],
        description: 'Open-source Postgres platform with active self-hosting, auth, and edge function discussions.',
    },
    {
        full_name: 'directus/directus',
        name: 'Directus',
        owner: 'directus',
        github_url: 'https://github.com/directus/directus',
        language: 'TypeScript',
        stacks: ['TypeScript', 'JavaScript', 'Docker / Self-hosted'],
        description: 'Composable data platform with Docker deployment, extensions, and permissions questions.',
    },
    {
        full_name: 'fastapi/fastapi',
        name: 'FastAPI',
        owner: 'fastapi',
        github_url: 'https://github.com/fastapi/fastapi',
        language: 'Python',
        stacks: ['Python', 'AI / LLM'],
        description: 'High-performance Python web framework with async, Pydantic, and OpenAPI schema discussions.',
    },
    {
        full_name: 'vllm-project/vllm',
        name: 'vLLM',
        owner: 'vllm-project',
        github_url: 'https://github.com/vllm-project/vllm',
        language: 'Python',
        stacks: ['Python', 'AI / LLM', 'Docker / Self-hosted'],
        description: 'High-throughput LLM inference engine with frequent CUDA, quantization, and serving discussions.',
    },
    {
        full_name: 'open-webui/open-webui',
        name: 'Open WebUI',
        owner: 'open-webui',
        github_url: 'https://github.com/open-webui/open-webui',
        language: 'Python',
        stacks: ['Python', 'JavaScript', 'AI / LLM', 'Docker / Self-hosted'],
        description: 'Self-hosted AI interface with active Docker, Ollama integration, and RAG configuration threads.',
    },
    {
        full_name: 'traefik/traefik',
        name: 'Traefik',
        owner: 'traefik',
        github_url: 'https://github.com/traefik/traefik',
        language: 'Go',
        stacks: ['Go', 'Docker / Self-hosted'],
        description: 'Cloud-native reverse proxy and load balancer with frequent Docker routing and TLS discussions.',
    },
    {
        full_name: 'pocketbase/pocketbase',
        name: 'PocketBase',
        owner: 'pocketbase',
        github_url: 'https://github.com/pocketbase/pocketbase',
        language: 'Go',
        stacks: ['Go', 'JavaScript'],
        description: 'Single-file Go backend with embedded SQLite, realtime subscriptions, and auth hooks.',
    },
    {
        full_name: 'tokio-rs/tokio',
        name: 'Tokio',
        owner: 'tokio-rs',
        github_url: 'https://github.com/tokio-rs/tokio',
        language: 'Rust',
        stacks: ['Rust'],
        description: 'Asynchronous runtime for Rust with frequent runtime, channel, and cancellation edge-case threads.',
    },
    {
        full_name: 'tauri-apps/tauri',
        name: 'Tauri',
        owner: 'tauri-apps',
        github_url: 'https://github.com/tauri-apps/tauri',
        language: 'Rust',
        stacks: ['Rust', 'TypeScript', 'JavaScript', 'React'],
        description: 'Desktop app framework combining Rust backends with web frontends and bundler config questions.',
    },
    {
        full_name: 'meilisearch/meilisearch',
        name: 'Meilisearch',
        owner: 'meilisearch',
        github_url: 'https://github.com/meilisearch/meilisearch',
        language: 'Rust',
        stacks: ['Rust', 'Docker / Self-hosted', 'AI / LLM'],
        description: 'Fast Rust-based search engine with indexing, vector search, and self-hosting discussions.',
    },
];
router.get('/by-stack', async (req, res, next) => {
    try {
        const rawStacks = typeof req.query.stacks === 'string' ? req.query.stacks : '';
        const selectedStacks = rawStacks
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
        const resultsMap = new Map();
        // 1. Include matching already-scanned repositories from Supabase if configured
        if (isSupabaseConfigured()) {
            try {
                const supabase = getSupabaseClient();
                const { data: scannedRepos } = await supabase
                    .from('repositories')
                    .select('full_name, name, owner, github_url, language, description')
                    .order('updated_at', { ascending: false })
                    .limit(30);
                for (const r of scannedRepos ?? []) {
                    const lang = (r.language ?? '').toLowerCase();
                    const desc = (r.description ?? '').toLowerCase();
                    const matches = selectedStacks.length === 0 ||
                        selectedStacks.some((s) => {
                            const sl = s.toLowerCase().split(' ')[0];
                            return lang.includes(sl) || desc.includes(sl);
                        });
                    if (matches) {
                        resultsMap.set(r.full_name, {
                            full_name: r.full_name,
                            name: r.name,
                            owner: r.owner,
                            github_url: r.github_url,
                            language: r.language,
                            description: r.description,
                            source: 'scanned',
                        });
                    }
                }
            }
            catch {
                // Non-fatal: still return catalog matches
            }
        }
        // 2. Include curated public repositories matching selected stacks
        for (const item of TECH_STACK_CATALOG) {
            const matches = selectedStacks.length === 0 ||
                selectedStacks.some((s) => item.stacks.includes(s));
            if (matches && !resultsMap.has(item.full_name)) {
                resultsMap.set(item.full_name, {
                    full_name: item.full_name,
                    name: item.name,
                    owner: item.owner,
                    github_url: item.github_url,
                    language: item.language,
                    description: item.description,
                    source: 'catalog',
                });
            }
        }
        res.json({ repositories: [...resultsMap.values()] });
    }
    catch (err) {
        next(err);
    }
});
router.post('/validate', async (req, res, next) => {
    try {
        const { repositoryUrl } = ValidateRepoSchema.parse(req.body);
        const metadata = await validateAndFetchRepository(repositoryUrl);
        res.json({ repository: metadata });
    }
    catch (err) {
        next(err);
    }
});
router.get('/:owner/:repo/top-issues', async (req, res, next) => {
    try {
        const { owner, repo } = req.params;
        const issues = await fetchTopContributorIssues(owner, repo, 10);
        res.json({ issues });
    }
    catch (err) {
        next(err);
    }
});
router.get('/:owner/:repo', async (req, res, next) => {
    try {
        const { owner, repo } = req.params;
        const metadata = await fetchRepositoryMetadata(owner, repo);
        res.json({ repository: metadata });
    }
    catch (err) {
        next(err);
    }
});
export default router;
