import { useState } from 'react'
import { FadeIn } from '@/components/common/MotionPrimitives'

const STEPS = [
  {
    number: '01',
    title: 'Discover',
    summary: 'Find discussions and user-reported problems across the web.',
    detailTitle: 'Targeted external community discovery',
    detailBody:
      'IssueX inspects the repository metadata and README, then runs targeted queries across Reddit, Hacker News, and developer forums limited to recent discussions (last 10 months).',
    bullets: [
      'Filters out irrelevant chatter and encrypted redirects',
      'Prioritizes genuine bug reports, setup errors, and doc gaps',
      'Extracts discussion text and preserves original source links',
    ],
  },
  {
    number: '02',
    title: 'Verify',
    summary: 'Cross-check discovered problems against existing GitHub issues and discussions.',
    detailTitle: 'AI clustering + GitHub duplicate verification',
    detailBody:
      'Duplicate complaints worded differently are grouped into a single canonical problem, then cross-checked against open issues, closed issues, and GitHub Discussions.',
    bullets: [
      'Excludes pull requests from issue matching',
      'Classifies as Potentially untracked, Needs verification, or Already tracked',
      'Computes an explainable Opportunity Score (0–100)',
    ],
  },
  {
    number: '03',
    title: 'Contribute',
    summary: 'Understand the problem, review its evidence and prepare a contribution.',
    detailTitle: 'Evidence-backed investigation & Contribution Studio',
    detailBody:
      'Inspect every supporting discussion link, review AI-assisted root-cause hypotheses and difficulty ratings, and generate an editable GitHub issue draft or contribution plan.',
    bullets: [
      'Browse opportunities filtered by tech stack, category, or difficulty',
      'Generate editable, copyable issue drafts without auto-posting',
      'Save high-signal opportunities to revisit in your workspace',
    ],
  },
]

export function HowItWorksSection() {
  const [activeIndex, setActiveIndex] = useState(0)
  const activeStep = STEPS[activeIndex]

  return (
    <section
      id="how-it-works"
      className="border-b border-[#262626] bg-[#080808] py-14 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <FadeIn className="max-w-2xl">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#737373]">
            How it works
          </p>
          <h2 className="mt-2 font-serif text-3xl font-normal tracking-[-0.02em] text-white sm:text-4xl">
            From scattered complaints to meaningful contributions.
          </h2>
        </FadeIn>

        <div className="mt-8 grid gap-px overflow-hidden rounded-[8px] border border-[#2E2E2E] bg-[#262626] md:grid-cols-3">
          {STEPS.map((step, idx) => {
            const isActive = idx === activeIndex
            return (
              <button
                key={step.number}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`p-5 text-left transition-colors cursor-pointer sm:p-6 ${
                  isActive
                    ? 'bg-[#111111]'
                    : 'bg-[#0B0B0B] hover:bg-[#111111]/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`font-mono text-[12px] ${
                      isActive ? 'text-white font-medium' : 'text-[#737373]'
                    }`}
                  >
                    {step.number}
                  </span>
                  <span
                    className={`h-px flex-1 ${
                      isActive ? 'bg-white/40' : 'bg-[#262626]'
                    }`}
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-4 text-base font-medium text-white">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[#A1A1A1]">
                  {step.summary}
                </p>
              </button>
            )
          })}
        </div>

        {/* Interactive step detail panel */}
        <div className="mt-4 rounded-[8px] border border-[#2E2E2E] bg-[#0B0B0B] p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] sm:p-6">
          <div className="grid gap-5 md:grid-cols-2 md:items-center">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#737373]">
                Stage {activeStep.number} · {activeStep.title}
              </span>
              <h4 className="mt-1.5 text-lg font-medium text-white">
                {activeStep.detailTitle}
              </h4>
              <p className="mt-2 text-[14px] leading-relaxed text-[#A1A1A1]">
                {activeStep.detailBody}
              </p>
            </div>
            <ul className="space-y-2.5 border-t border-[#262626] pt-4 md:border-l md:border-t-0 md:pl-6 md:pt-0">
              {activeStep.bullets.map((bullet) => (
                <li
                  key={bullet}
                  className="flex items-start gap-2.5 text-[13px] text-[#D4D4D4]"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white" aria-hidden="true" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
