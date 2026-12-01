import { MessageSquare, GitBranch } from 'lucide-react'
import { FadeIn } from '@/components/common/MotionPrimitives'
import { StatusBadge, DifficultyTag } from '@/components/common/StatusBadge'
import { PREVIEW_OPPORTUNITIES } from '@/data/mockData'

export function ProductPreviewSection() {
  return (
    <section id="preview" className="border-b border-[#262626] py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <FadeIn className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#737373]">
              Product preview
            </p>
            <h2 className="mt-3 font-serif text-3xl font-normal tracking-[-0.02em] text-[#F5F5F5] sm:text-4xl">
              A clearer way to discover open-source opportunities.
            </h2>
          </div>
          <span className="inline-flex w-fit items-center rounded-[6px] border border-[#262626] bg-[#0B0B0B] px-2.5 py-1 font-mono text-[11px] text-[#737373]">
            Illustrative preview
          </span>
        </FadeIn>

        <FadeIn delay={0.08} className="mt-10">
          <div className="overflow-hidden rounded-[8px] border border-[#262626] bg-[#0B0B0B]">
            {/* Window header bar */}
            <div className="flex items-center justify-between border-b border-[#262626] bg-[#111111] px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#3A3A3A]" />
                <span className="h-2 w-2 rounded-full bg-[#3A3A3A]" />
                <span className="h-2 w-2 rounded-full bg-[#3A3A3A]" />
                <span className="ml-2 font-mono text-[11px] text-[#737373]">
                  issuex / opportunities — sample records
                </span>
              </div>
              <span className="hidden font-mono text-[11px] text-[#737373] sm:inline">
                3 illustrative entries
              </span>
            </div>

            {/* Opportunity rows */}
            <div className="divide-y divide-[#262626]">
              {PREVIEW_OPPORTUNITIES.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-4 p-5 transition-colors hover:bg-[#171717]/60 md:flex-row md:items-center"
                >
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-[#F5F5F5]">
                        <GitBranch className="h-3.5 w-3.5 text-[#737373]" aria-hidden="true" />
                        {item.repository}
                      </span>
                      <span className="font-mono text-[11px] text-[#737373]">
                        ({item.repoOwner})
                      </span>
                    </div>
                    <p className="text-[14px] font-medium text-[#F5F5F5]">
                      {item.problem}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-[12px] text-[#A1A1A1]">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px]">
                        <MessageSquare className="h-3 w-3 text-[#737373]" aria-hidden="true" />
                        {item.evidenceCount} discussions
                      </span>
                      <span className="text-[#404040]" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono text-[11px] text-[#737373]">
                        {item.sources.join(', ')}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 md:shrink-0">
                    <StatusBadge status={item.status} />
                    <DifficultyTag difficulty={item.difficulty} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  )
}
