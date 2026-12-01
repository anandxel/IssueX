import crypto from 'node:crypto';
import axios from 'axios';
import * as cheerio from 'cheerio';
import { createScrapingdogClient, getScrapingdogApiKey, } from './scrapingdog.client.js';
import { LIMITS } from '../../config/constants.js';
import { detectSourcePlatform } from '../../utils/url.js';
const scrapeCache = new Map();
const CACHE_TTL_MS = 30 * 60 * 1000;
function hashContent(text) {
    return crypto.createHash('sha256').update(text).digest('hex').slice(0, 16);
}
function cleanText(raw) {
    return raw
        .replace(/\r\n/g, '\n')
        .replace(/[ \t]+/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}
function parseSourceHtml(html, fallbackTitle, platform) {
    const $ = cheerio.load(html);
    $('script, style, noscript, nav, footer, header, iframe, svg').remove();
    const pageTitle = $('meta[property="og:title"]').attr('content')?.trim() ||
        $('title').text().trim() ||
        fallbackTitle;
    // Source-aware extraction
    if (platform === 'Stack Overflow') {
        const qTitle = $('#question-header h1').text().trim() || pageTitle;
        const qBody = $('.question .s-prose').first().text().trim();
        const answers = $('.answer .s-prose')
            .slice(0, 3)
            .map((_, el) => $(el).text().trim())
            .get()
            .filter(Boolean);
        const combined = [
            qBody ? `Question:\n${qBody}` : '',
            ...answers.map((a, idx) => `Answer ${idx + 1}:\n${a}`),
        ]
            .filter(Boolean)
            .join('\n\n');
        if (combined.length > 80) {
            return {
                title: qTitle,
                content: cleanText(combined).slice(0, LIMITS.MAX_EXTRACTED_CONTENT_CHARS),
                author: $('.question .user-details a').first().text().trim() || null,
            };
        }
    }
    if (platform === 'Reddit') {
        const postTitle = $('a.title').first().text().trim() ||
            $('h1').first().text().trim() ||
            pageTitle;
        const postBody = $('.expando .usertext-body .md').first().text().trim() ||
            $('[slot="text-body"]').text().trim() ||
            $('shreddit-post').attr('post-title') ||
            $('article').first().text().trim();
        const comments = $('.commentarea .usertext-body .md, shreddit-comment [slot="comment"], .comment .md')
            .slice(0, 8)
            .map((_, el) => $(el).text().trim())
            .get()
            .filter(Boolean);
        const combined = [postBody, ...comments.map((c) => `Comment: ${c}`)]
            .filter(Boolean)
            .join('\n\n');
        if (combined.length > 60) {
            return {
                title: postTitle,
                content: cleanText(combined).slice(0, LIMITS.MAX_EXTRACTED_CONTENT_CHARS),
                author: $('.top-matter .author').first().text().trim() || null,
            };
        }
    }
    if (platform === 'Hacker News') {
        const hnTitle = $('.titleline a').first().text().trim() || pageTitle;
        const topText = $('.toptext').text().trim();
        const comments = $('.commtext')
            .slice(0, 8)
            .map((_, el) => $(el).text().trim())
            .get()
            .filter(Boolean);
        const combined = [topText, ...comments.map((c) => `Comment: ${c}`)]
            .filter(Boolean)
            .join('\n\n');
        if (combined.length > 60) {
            return {
                title: hnTitle,
                content: cleanText(combined).slice(0, LIMITS.MAX_EXTRACTED_CONTENT_CHARS),
                author: $('.hnuser').first().text().trim() || null,
            };
        }
    }
    // Generic main-content extraction for developer forums and blogs
    const mainSelector = $('main').text().trim() ||
        $('article').text().trim() ||
        $('[role="main"]').text().trim() ||
        $('body').text().trim();
    return {
        title: pageTitle,
        content: cleanText(mainSelector).slice(0, LIMITS.MAX_EXTRACTED_CONTENT_CHARS),
        author: null,
    };
}
function looksBlockedOrJsOnly(html, extractedLength) {
    const lower = html.toLowerCase();
    if (lower.includes('enable javascript') ||
        lower.includes('just a moment...') ||
        lower.includes('cf-browser-verification')) {
        return true;
    }
    return extractedLength < 100;
}
async function fetchRawHtml(url, dynamic) {
    const client = createScrapingdogClient(LIMITS.SCRAPE_TIMEOUT_MS);
    const apiKey = getScrapingdogApiKey();
    const { data } = await client.get('/scrape', {
        params: {
            api_key: apiKey,
            url,
            dynamic: dynamic ? 'true' : 'false',
        },
        responseType: 'text',
    });
    return typeof data === 'string' ? data : JSON.stringify(data);
}
function stripHtml(html) {
    const $ = cheerio.load(html);
    return $.text().trim();
}
async function tryFetchHackerNewsAlgolia(url, fallbackTitle) {
    const match = url.match(/news\.ycombinator\.com\/item\?id=(\d+)/i);
    if (!match)
        return null;
    const itemId = match[1];
    try {
        const { data } = await axios.get(`https://hn.algolia.com/api/v1/items/${itemId}`, {
            timeout: 10000,
        });
        const parts = [];
        if (data.text)
            parts.push(stripHtml(data.text));
        if (Array.isArray(data.children)) {
            for (const c of data.children.slice(0, 12)) {
                if (c.text) {
                    const text = stripHtml(c.text);
                    if (text)
                        parts.push(`Comment (${c.author ?? 'anon'}): ${text}`);
                }
            }
        }
        const content = cleanText(parts.join('\n\n')).slice(0, LIMITS.MAX_EXTRACTED_CONTENT_CHARS);
        if (content.length < 40)
            return null;
        return {
            title: data.title || fallbackTitle,
            url,
            sourcePlatform: 'Hacker News',
            extractedContent: content,
            author: data.author ?? null,
            publishedAt: data.created_at ?? null,
            extractionStatus: 'success',
            contentHash: hashContent(content),
        };
    }
    catch {
        return null;
    }
}
export async function scrapeExternalPage(url, fallbackTitle, explicitPlatform, searchSnippet) {
    const cached = scrapeCache.get(url);
    if (cached && cached.expiresAt > Date.now()) {
        return cached.post;
    }
    const platform = explicitPlatform || detectSourcePlatform(url);
    // Use public HN Algolia API for Hacker News item URLs for full structured comments
    if (platform === 'Hacker News') {
        const hnPost = await tryFetchHackerNewsAlgolia(url, fallbackTitle);
        if (hnPost) {
            scrapeCache.set(url, { expiresAt: Date.now() + CACHE_TTL_MS, post: hnPost });
            return hnPost;
        }
    }
    const targetScrapeUrl = platform === 'Reddit'
        ? url.replace(/^https?:\/\/(?:www\.)?reddit\.com/i, 'https://old.reddit.com')
        : url;
    const buildPartialFromSnippet = (reason) => {
        if (!searchSnippet || searchSnippet.trim().length < 25)
            return null;
        const content = `Title: ${fallbackTitle}\nSearch Excerpt: ${searchSnippet.trim()}`;
        return {
            title: fallbackTitle,
            url,
            sourcePlatform: platform,
            extractedContent: content,
            author: null,
            extractionStatus: 'partial',
            extractionError: reason,
            contentHash: hashContent(content),
        };
    };
    try {
        let html = await fetchRawHtml(targetScrapeUrl, false);
        let parsed = parseSourceHtml(html, fallbackTitle, platform);
        // Controlled fallback to dynamic=true only when static HTML is insufficient
        if (looksBlockedOrJsOnly(html, parsed.content.length)) {
            try {
                html = await fetchRawHtml(targetScrapeUrl, true);
                parsed = parseSourceHtml(html, fallbackTitle, platform);
            }
            catch {
                // Keep initial result if dynamic retry fails
            }
        }
        if (!parsed.content ||
            parsed.content.length < 60 ||
            parsed.title.toLowerCase() === 'welcome to reddit') {
            const partial = buildPartialFromSnippet('Full page scrape was blocked or empty; using Google Search excerpt.');
            if (partial)
                return partial;
            return {
                title: parsed.title || fallbackTitle,
                url,
                sourcePlatform: platform,
                extractedContent: null,
                author: parsed.author,
                extractionStatus: 'failed',
                extractionError: 'Page content was empty, blocked, or required authentication.',
            };
        }
        const post = {
            title: parsed.title || fallbackTitle,
            url,
            sourcePlatform: platform,
            extractedContent: parsed.content,
            author: parsed.author,
            extractionStatus: parsed.content.length >= 200 ? 'success' : 'partial',
            contentHash: hashContent(parsed.content),
        };
        scrapeCache.set(url, {
            expiresAt: Date.now() + CACHE_TTL_MS,
            post,
        });
        return post;
    }
    catch (err) {
        const message = err instanceof Error ? err.message : 'Scraping request failed';
        const partial = buildPartialFromSnippet(`Full page scrape failed (${message}); using Google Search excerpt.`);
        if (partial)
            return partial;
        return {
            title: fallbackTitle,
            url,
            sourcePlatform: platform,
            extractedContent: null,
            extractionStatus: 'failed',
            extractionError: message,
        };
    }
}
