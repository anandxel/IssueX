import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertCircle, Trash2 } from 'lucide-react'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { OpportunityCard } from '@/components/dashboard/OpportunityCard'
import { EmptyState } from '@/components/common/EmptyState'
import { CardListSkeleton } from '@/components/common/LoadingState'
import { api } from '@/services/api'

export function SavedPage() {
  const queryClient = useQueryClient()

  const savedQuery = useQuery({
    queryKey: ['saved'],
    queryFn: () => api.getSavedOpportunities(),
    retry: false,
  })

  const removeMutation = useMutation({
    mutationFn: (id: string) => api.removeSavedOpportunity(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['saved'] })
    },
  })

  const savedItems = savedQuery.data?.saved ?? []

  return (
    <DashboardLayout
      title="Saved"
      subtitle="Opportunities bookmarked in your anonymous workspace"
    >
      <div className="space-y-4">
        {savedQuery.error ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-[8px] border border-amber-500/30 bg-amber-500/5 p-4 text-[13px] text-amber-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
            <span>
              {savedQuery.error instanceof Error
                ? savedQuery.error.message
                : 'Unable to load saved opportunities.'}
            </span>
          </div>
        ) : savedQuery.isLoading ? (
          <CardListSkeleton count={3} label="Loading saved items..." />
        ) : savedItems.length === 0 ? (
          <EmptyState
            title="No saved opportunities yet"
            description="Bookmark opportunities from scan results or the Discover page to keep track of problems you want to investigate."
            actionLabel="Explore Discover"
            actionTo="/dashboard/discover"
          />
        ) : (
          <div className="space-y-3">
            {savedItems.map((item) =>
              item.problems ? (
                <div key={item.id} className="space-y-2">
                  <OpportunityCard opportunity={item.problems} />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={removeMutation.isPending}
                      onClick={() => removeMutation.mutate(item.id)}
                      className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#262626] bg-[#0B0B0B] px-2.5 py-1 font-mono text-[11px] text-[#737373] hover:border-red-500/30 hover:text-red-300 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ) : null,
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
