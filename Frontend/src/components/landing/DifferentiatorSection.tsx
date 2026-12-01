import { Check, Minus } from 'lucide-react'
import { FadeIn } from '@/components/common/MotionPrimitives'

const GITHUB_POINTS = [
  'Formal issue tracking.',
  'Maintainer discussions.',
  'Existing bug reports.',
]

const ISSUEX_POINTS = [
  'External user complaints.',
  'Recurring problems across communities.',
  'Cross-checking against existing GitHub records.',
  'Potential contribution opportunities.',
]

export function DifferentiatorSection() {
  return (
    <section className="border-b border-[#262626] bg-[#080808] py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <FadeIn className="max-w-2xl">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#737373]">
            Perspective
          </p>
          <h2 className="mt-3 font-serif text-3xl font-normal tracking-[-0.02em] text-[#F5F5F5] sm:text-4xl">
            GitHub shows what&apos;s reported. IssueX explores what&apos;s being discussed.
          </h2>
        </FadeIn>

        <div className="mt-12 grid gap-4 md:grid-cols-2">
          <FadeIn>
            <div className="h-full rounded-[8px] border border-[#262626] bg-[#0B0B0B] p-6 sm:p-8">
              <div className="flex items-center justify-between border-b border-[#262626] pb-4">
                <h3 className="text-[15px] font-medium text-[#A1A1A1]">GitHub</h3>
                <span className="font-mono text-[11px] text-[#737373]">
                  Reported scope
                </span>
              </div>
              <ul className="mt-6 space-y-3.5">
                {GITHUB_POINTS.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-[14px] text-[#A1A1A1]">
                    <Minus className="mt-0.5 h-4 w-4 shrink-0 text-[#737373]" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </FadeIn>

          <FadeIn delay={0.06}>
            <div className="h-full rounded-[8px] border border-[#3A3A3A] bg-[#0B0B0B] p-6 sm:p-8">
              <div className="flex items-center justify-between border-b border-[#262626] pb-4">
                <h3 className="text-[15px] font-medium text-[#F5F5F5]">IssueX</h3>
                <span className="font-mono text-[11px] text-[#A1A1A1]">
                  Broader signal
                </span>
              </div>
              <ul className="mt-6 space-y-3.5">
                {ISSUEX_POINTS.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-[14px] text-[#F5F5F5]">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F5F5F5]" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  )
}
