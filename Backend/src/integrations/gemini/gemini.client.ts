import { GoogleGenAI } from '@google/genai'
import { env, isGeminiConfigured } from '../../config/env.js'
import { AppError } from '../../utils/errors.js'

let cachedAi: GoogleGenAI | null = null
let preferredModel: string = env.geminiModel

const FALLBACK_MODELS = [
  'gemini-3.8-flash',
  'gemini-3.7-flash',
  'gemini-flash-latest',
  'gemini-flash-lite-latest',
]

export function getGeminiClient(): GoogleGenAI {
  if (!isGeminiConfigured()) {
    throw new AppError(
      'Gemini API key is not configured. Set GEMINI_API_KEY in Backend/.env.',
      503,
      'GEMINI_NOT_CONFIGURED',
    )
  }

  if (!cachedAi) {
    cachedAi = new GoogleGenAI({ apiKey: env.geminiApiKey })
  }

  return cachedAi
}

function isTransientGeminiError(err: unknown): boolean {
  if (typeof err === 'object' && err !== null && 'status' in err) {
    const status = Number((err as { status?: unknown }).status)
    return status === 429 || status === 503
  }
  const msg = err instanceof Error ? err.message : ''
  return (
    msg.includes('"code":503') ||
    msg.includes('"code":429') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('fetch failed') ||
    msg.includes('timed out')
  )
}

function withTimeout<T>(promise: Promise<T>, ms = 30000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(`Gemini request timed out after ${ms}ms`)), ms),
    ),
  ])
}

async function generateWithFallback(
  buildCall: (model: string) => Promise<{ text?: string }>,
): Promise<string> {
  const modelsToTry = Array.from(
    new Set([preferredModel, env.geminiModel, ...FALLBACK_MODELS]),
  )
  let lastError: unknown

  for (const model of modelsToTry) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await withTimeout(buildCall(model), 30000)
        preferredModel = model
        return res.text?.trim() ?? ''
      } catch (err) {
        lastError = err
        if (isTransientGeminiError(err)) {
          await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)))
          continue
        }
        throw err
      }
    }
  }

  throw lastError
}

function repairAndParseJson<T>(rawText: string): T {
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim()

  try {
    return JSON.parse(cleaned) as T
  } catch {
    // Extract outermost JSON object and strip trailing commas
    const start = cleaned.indexOf('{')
    const end = cleaned.lastIndexOf('}')
    if (start !== -1 && end > start) {
      const sliced = cleaned
        .slice(start, end + 1)
        .replace(/,\s*([}\]])/g, '$1')
      return JSON.parse(sliced) as T
    }
    throw new SyntaxError('No valid JSON object found in Gemini output')
  }
}

export async function generateStructuredJson<T>(
  prompt: string,
  fallbackParse?: (text: string) => T,
): Promise<T> {
  const ai = getGeminiClient()

  let lastError: unknown
  for (let parseAttempt = 0; parseAttempt < 2; parseAttempt++) {
    const rawText = await generateWithFallback((model) =>
      ai.models.generateContent({
        model,
        contents:
          parseAttempt === 0
            ? prompt
            : `${prompt}\n\nIMPORTANT: Return ONLY strictly valid RFC 8259 JSON with double-quoted keys and no trailing commas.`,
        config: {
          responseMimeType: 'application/json',
          temperature: 0,
        },
      }),
    )

    if (!rawText) {
      lastError = new AppError('Gemini returned an empty response.', 502, 'GEMINI_EMPTY_RESPONSE')
      continue
    }

    try {
      return repairAndParseJson<T>(rawText)
    } catch (err) {
      lastError = err
      if (fallbackParse) {
        try {
          return fallbackParse(rawText)
        } catch {
          // retry once
        }
      }
    }
  }

  throw new AppError(
    `Failed to parse Gemini JSON output: ${lastError instanceof Error ? lastError.message : 'invalid JSON'}`,
    502,
    'GEMINI_INVALID_JSON',
  )
}

export async function generateMarkdownText(prompt: string): Promise<string> {
  const ai = getGeminiClient()
  return generateWithFallback((model) =>
    ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        temperature: 0.3,
      },
    }),
  )
}
