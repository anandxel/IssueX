import { ExternalLink } from 'lucide-react'
import { SUGGESTED_REPOS } from '@/data/mockData'

interface RecommendedReposProps {
  onPrefillRepo: (url: string) => void
}

export function RecommendedRepos({ onPrefillRepo }: RecommendedReposProps) {
  return (
    <section aria-labelledby="suggested-repos-heading" className="min-w-0">
      <div className="mb-3 flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
        <h2
          id="suggested-repos-heading"
          className="text-[13px] font-medium text-[#A1A1A1]"
        >
          Suggested repositories
        </h2>
        <span className="font-mono text-[11px] text-[#737373]">
          Static starter list
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {SUGGESTED_REPOS.map((repo) => (
          <article
            key={repo.id}
            className="flex min-w-0 flex-col justify-between rounded-[8px] border border-[#262626] bg-[#0B0B0B] p-5 transition-colors hover:border-[#3A3A3A]"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate text-[15px] font-medium text-[#F5F5F5]">
                    {repo.name}
                  </h3>
                  <p className="mt-0.5 truncate font-mono text-[11px] text-[#737373]">
                    {repo.fullName}
                  </p>
                </div>
                <span className="shrink-0 rounded-[6px] border border-[#262626] bg-[#111111] px-2 py-0.5 font-mono text-[11px] text-[#737373]">
                  {repo.language}
                </span>
              </div>

              <p className="mt-3 text-[13px] leading-relaxed text-[#A1A1A1]">
                {repo.description}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-[#262626] pt-4">
              <a
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#262626] bg-[#111111] px-2.5 py-1.5 text-[12px] text-[#A1A1A1] transition-colors hover:border-[#404040] hover:bg-[#171717] hover:text-[#F5F5F5]"
              >
                <span>View repository</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={() => onPrefillRepo(repo.url)}
                className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#F5F5F5] px-2.5 py-1.5 text-[12px] font-medium text-black transition-colors hover:bg-white cursor-pointer"
              >
                <span>Scan repository</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
