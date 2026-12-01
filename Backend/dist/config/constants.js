export const SCAN_STAGES = {
    INITIALIZING: 'Initializing repository analysis',
    FETCHING_METADATA: 'Fetching repository metadata',
    DISCOVERING_DISCUSSIONS: 'Discovering external discussions',
    EXTRACTING_CONTENT: 'Extracting discussion content',
    IDENTIFYING_PROBLEMS: 'Identifying and clustering problems',
    CHECKING_GITHUB: 'Checking existing GitHub issues',
    GENERATING_OPPORTUNITIES: 'Generating opportunities',
    SAVING_RESULTS: 'Saving scan results',
    COMPLETED: 'Completed',
};
export const LIMITS = {
    MAX_SEARCH_QUERIES: 6,
    MAX_SCRAPE_PAGES: 15,
    MAX_README_CHARS: 4000,
    MAX_EXTRACTED_CONTENT_CHARS: 6000,
    MAX_GITHUB_ISSUES_FETCH: 100,
    MAX_GITHUB_DISCUSSIONS_FETCH: 30,
    HTTP_TIMEOUT_MS: 20000,
    SCRAPE_TIMEOUT_MS: 30000,
    SCRAPE_CONCURRENCY: 3,
};
