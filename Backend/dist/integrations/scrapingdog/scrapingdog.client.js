import axios from 'axios';
import { env, isScrapingdogConfigured } from '../../config/env.js';
import { LIMITS } from '../../config/constants.js';
import { AppError } from '../../utils/errors.js';
export function createScrapingdogClient(timeoutMs = LIMITS.HTTP_TIMEOUT_MS) {
    if (!isScrapingdogConfigured()) {
        throw new AppError('Scrapingdog API key is not configured. Set SCRAPINGDOG_API_KEY in Backend/.env.', 503, 'SCRAPINGDOG_NOT_CONFIGURED');
    }
    return axios.create({
        baseURL: 'https://api.scrapingdog.com',
        timeout: timeoutMs,
    });
}
export function getScrapingdogApiKey() {
    if (!env.scrapingdogApiKey) {
        throw new AppError('Scrapingdog API key is not configured.', 503, 'SCRAPINGDOG_NOT_CONFIGURED');
    }
    return env.scrapingdogApiKey;
}
