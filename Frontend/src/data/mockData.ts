import type { PreviewOpportunity, SuggestedRepo } from '@/types'

export const EXTERNAL_SOURCES = [
  'GitHub',
  'Reddit',
  'Stack Overflow',
  'Developer Forums',
] as const

/**
 * Used strictly on the public landing page's "Illustrative preview" section.
 * Never used inside the dashboard.
 */
export const PREVIEW_OPPORTUNITIES: PreviewOpportunity[] = [
  {
    id: 'opp-1',
    repository: 'Rocket.Chat',
    repoOwner: 'RocketChat/Rocket.Chat',
    problem: 'Installation fails behind certain reverse proxies',
    evidenceCount: 8,
    sources: ['Reddit', 'Developer Forums'],
    status: 'Potentially untracked',
    difficulty: 'Medium',
  },
  {
    id: 'opp-2',
    repository: 'React',
    repoOwner: 'facebook/react',
    problem: 'Confusing error message during hydration mismatch',
    evidenceCount: 5,
    sources: ['Stack Overflow', 'Reddit'],
    status: 'Needs verification',
    difficulty: 'Advanced',
  },
  {
    id: 'opp-3',
    repository: 'LangChain',
    repoOwner: 'langchain-ai/langchain',
    problem: 'Documentation unclear about custom tool argument schemas',
    evidenceCount: 11,
    sources: ['Reddit', 'Stack Overflow', 'Developer Forums'],
    status: 'Already tracked',
    difficulty: 'Easy',
  },
]

/**
 * Static starter repositories for quick testing on the dashboard.
 * Clearly labeled "Suggested repositories" — not dynamic recommendations.
 */
export const SUGGESTED_REPOS: SuggestedRepo[] = [
  {
    id: 'sug-rocketchat',
    name: 'Rocket.Chat',
    fullName: 'RocketChat/Rocket.Chat',
    url: 'https://github.com/RocketChat/Rocket.Chat',
    description:
      'Open-source communications platform with active self-hosting and proxy deployment discussions.',
    language: 'TypeScript',
  },
  {
    id: 'sug-appwrite',
    name: 'Appwrite',
    fullName: 'appwrite/appwrite',
    url: 'https://github.com/appwrite/appwrite',
    description:
      'Backend-as-a-service platform with frequent community questions around SDKs and Docker setups.',
    language: 'TypeScript',
  },
  {
    id: 'sug-calcom',
    name: 'Cal.com',
    fullName: 'calcom/cal.com',
    url: 'https://github.com/calcom/cal.com',
    description:
      'Scheduling infrastructure where self-hosters often surface edge-case timezone and OAuth issues.',
    language: 'TypeScript',
  },
  {
    id: 'sug-langchain',
    name: 'LangChain',
    fullName: 'langchain-ai/langchain',
    url: 'https://github.com/langchain-ai/langchain',
    description:
      'LLM application framework with fast-moving APIs and recurring schema documentation questions.',
    language: 'Python',
  },
  {
    id: 'sug-supabase',
    name: 'Supabase',
    fullName: 'supabase/supabase',
    url: 'https://github.com/supabase/supabase',
    description:
      'Open-source Postgres developer platform with active self-hosting, auth, and edge function discussions.',
    language: 'TypeScript',
  },
  {
    id: 'sug-nextjs',
    name: 'Next.js',
    fullName: 'vercel/next.js',
    url: 'https://github.com/vercel/next.js',
    description:
      'Full-stack React framework with frequent App Router, caching, and deployment edge-case reports.',
    language: 'JavaScript',
  },
  {
    id: 'sug-n8n',
    name: 'n8n',
    fullName: 'n8n-io/n8n',
    url: 'https://github.com/n8n-io/n8n',
    description:
      'Workflow automation tool where self-hosters regularly discuss webhook, Docker, and node integration bugs.',
    language: 'TypeScript',
  },
  {
    id: 'sug-vite',
    name: 'Vite',
    fullName: 'vitejs/vite',
    url: 'https://github.com/vitejs/vite',
    description:
      'Frontend build tool with community discussions around HMR, SSR, and plugin compatibility.',
    language: 'TypeScript',
  },
  {
    id: 'sug-grafana',
    name: 'Grafana',
    fullName: 'grafana/grafana',
    url: 'https://github.com/grafana/grafana',
    description:
      'Observability and dashboarding platform with frequent alerting, datasource, and plugin configuration questions.',
    language: 'TypeScript',
  },
]
