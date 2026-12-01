import { QueryClient } from '@tanstack/react-query'

/**
 * Shared TanStack Query client configured for future IssueX backend API integration.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})
