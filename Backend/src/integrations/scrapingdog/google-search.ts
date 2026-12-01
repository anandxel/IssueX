import {
  createScrapingdogClient,
  getScrapingdogApiKey,
} from './scrapingdog.client.js'
import { detectSourcePlatform, normalizeExternalUrl } from '../../utils/url.js'
import type { SearchResult } from '../../types/index.js'

interface RawDiscussionItem {
  title?: string
  link?: string
  source?: string
  date?: string
  extensions?: string[]
}

interface RawOrganicItem {
  title?: string
  link?: string
  snippet?: string
  source?: string
  date?: string
}

// Simple in-memory cache (15 min TTL) to conserve Scrapingdog credits on repeated scans
const searchCache = new Map<string, { expiresAt: number; results: SearchResult[] }>()
const CACHE_TTL_MS = 15 * 60 * 1000

export async function searchGoogleViaScrapingdog(
  query: string,
): Promise<SearchResult[]> {
  const cacheKey = query.trim().toLowerCase()
  const cached = searchCache.get(cacheKey)
  if (cached && cached.expiresAt > Date.now()) {
    return cached.results
  }

  const client = createScrapingdogClient()
  const apiKey = getScrapingdogApiKey()

  const { data } = await client.get<{
    discussion_and_forums?: RawDiscussionItem[]
    organic_results?: RawOrganicItem[]
  }>('/google', {
    params: {
      api_key: apiKey,
      query,
      advance_search: 'false',
      page: 0,
    },
  })

  const results: SearchResult[] = []

  if (Array.isArray(data?.discussion_and_forums)) {
    for (const item of data.discussion_and_forums) {
      if (!item.link || !item.title) continue
      if (item.link.toLowerCase().includes('google.com/')) continue
      const normalizedUrl = normalizeExternalUrl(item.link)
      results.push({
        title: item.title.trim(),
        url: item.link,
        normalizedUrl,
        sourcePlatform: detectSourcePlatform(item.link, item.source),
        publishedAt: item.date,
        community: item.source,
        engagement: Array.isArray(item.extensions)
          ? item.extensions.join(' · ')
          : undefined,
        discoveryQuery: query,
        resultType: 'discussion',
      })
    }
  }

  if (Array.isArray(data?.organic_results)) {
    for (const item of data.organic_results) {
      if (!item.link || !item.title) continue
      const lowerLink = item.link.toLowerCase()
      // Skip github.com and encrypted google.com/url redirects
      if (lowerLink.includes('github.com/') || lowerLink.includes('google.com/')) continue

      const normalizedUrl = normalizeExternalUrl(item.link)
      results.push({
        title: item.title.trim(),
        url: item.link,
        normalizedUrl,
        sourcePlatform: detectSourcePlatform(item.link, item.source),
        snippet: item.snippet?.trim(),
        publishedAt: item.date,
        discoveryQuery: query,
        resultType: 'organic',
      })
    }
  }

  searchCache.set(cacheKey, {
    expiresAt: Date.now() + CACHE_TTL_MS,
    results,
  })

  return results
}
