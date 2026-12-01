import { LIMITS } from '../config/constants.js'
import { scrapeExternalPage } from '../integrations/scrapingdog/web-scraper.js'
import type { ExtractedPost, SearchResult } from '../types/index.js'

export async function extractSelectedDiscussions(
  selected: SearchResult[],
  searchResultIdByUrl: Map<string, string>,
): Promise<{ posts: ExtractedPost[]; warnings: string[] }> {
  const posts: ExtractedPost[] = []
  const warnings: string[] = []

  for (let i = 0; i < selected.length; i += LIMITS.SCRAPE_CONCURRENCY) {
    const batch = selected.slice(i, i + LIMITS.SCRAPE_CONCURRENCY)
    const batchResults = await Promise.all(
      batch.map(async (item) => {
        const scraped = await scrapeExternalPage(
          item.url,
          item.title,
          item.sourcePlatform,
          item.snippet,
        )
        scraped.searchResultId = searchResultIdByUrl.get(item.normalizedUrl)
        scraped.publishedAt = item.publishedAt ?? null
        return scraped
      }),
    )

    for (const post of batchResults) {
      posts.push(post)
      if (post.extractionStatus === 'failed' && post.extractionError) {
        warnings.push(`Extraction failed for ${post.url}: ${post.extractionError}`)
      }
    }
  }

  return { posts, warnings }
}
