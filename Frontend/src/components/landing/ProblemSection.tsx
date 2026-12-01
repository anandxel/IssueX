import { useState } from 'react'
import { MessageSquareWarning, GitPullRequestDraft, Compass } from 'lucide-react'
import { FadeIn } from '@/components/common/MotionPrimitives'
import { StatusBadge } from '@/components/common/StatusBadge'

const PROBLEM_BLOCKS = [
  {
    icon: MessageSquareWarning,
    title: 'Hidden Complaints',
    description:
      'Real users discuss problems across forums and communities.',
  },
  {
    icon: Compass,
    title: 'Untracked Problems',
    description:
      'Recurring complaints may not have a corresponding GitHub issue.',
  },
  {
    icon: GitPullRequestDraft,
    title: 'Missed Contributions',
    description:
      'Contributors often struggle to find meaningful problems worth solving.',
  },
]

const SCORE_CRITERIA = [
  'Number of independent discussions',
  'Number of different platforms',
  'Recurrence of the same complaint',
  'Relevance to the repository',
  'Quality of extracted evidence',
  'Confidence in GitHub matching',
]

const EXAMPLES = {
  bugA: {
    label: 'Bug A · High signal',
    title: 'Reverse proxy configuration failure',
    status: 'Potentially untracked' as const,
    strength: 'Strong evidence',
    score: 88,
    discussions: 12,
    platforms: 3,
    age: '4',
    summary:
      '12 independent discussions across 3 platforms describing the same deployment failure, with no matching open GitHub issue found.',
  },
  bugB: {
    label: 'Bug B · Low signal',
    title: 'Isolated local environment setup warning',
    status: 'Needs verification' as const,
    strength: 'Low evidence',
    score: 28,
    discussions: 1,
    platforms: 1,
    age: '6',
    summary:
      '1 discussion on a single forum with limited technical context. Deprioritized so contributors focus on higher-signal issues first.',
  },
}

export function ProblemSection() {
  const [selectedExample, setSelectedExample] = useState<'bugA' | 'bugB'>('bugA')
  const current = EXAMPLES[selectedExample]

  return (
    <section id="why-issuex" className="border-b border-[#262626] py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <FadeIn className="max-w-2xl">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#737373]">
            Why IssueX
          </p>
          <h2 className="mt-2 font-serif text-3xl font-normal tracking-[-0.02em] text-white sm:text-4xl">
            The best contribution opportunities aren&apos;t always on GitHub.
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#A1A1A1]">
            Developers discuss bugs, broken workflows and missing features across
            communities every day. Not every complaint deserves equal attention—IssueX
            scores each opportunity so you know what to work on first.
          </p>
        </FadeIn>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {PROBLEM_BLOCKS.map((item, idx) => {
            const Icon = item.icon
            return (
              <FadeIn key={item.title} delay={idx * 0.05}>
                <div className="h-full rounded-[8px] border border-[#2E2E2E] bg-[#0B0B0B] p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] transition-colors hover:border-[#404040]">
                  <div className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#262626] bg-[#111111] text-white">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-[15px] font-medium text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-[#A1A1A1]">
                    {item.description}
                  </p>
                </div>
              </FadeIn>
            )
          })}
        </div>

        {/* Interactive Opportunity Score Demo */}
        <FadeIn delay={0.1} className="mt-8">
          <div className="rounded-[8px] border border-[#2E2E2E] bg-[#0B0B0B] p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] sm:p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-[#262626] pb-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-[15px] font-medium text-white">
                  Opportunity Score: Separating signal from noise
                </h3>
                <p className="mt-1 text-[13px] text-[#A1A1A1]">
                  Compare how IssueX ranks two discovered problems so contributors don&apos;t drown in low-signal threads.
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {(['bugA', 'bugB'] as const).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedExample(key)}
                    className={`rounded-[6px] border px-3 py-1.5 font-mono text-[12px] transition-colors cursor-pointer ${
                      selectedExample === key
                        ? 'border-white bg-white font-medium text-black'
                        : 'border-[#262626] bg-[#111111] text-[#A1A1A1] hover:border-[#404040] hover:text-white'
                    }`}
                  >
                    {EXAMPLES[key].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 grid gap-6 lg:grid-cols-5">
              <div className="rounded-[8px] border border-[#262626] bg-[#080808] p-5 lg:col-span-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#737373]">
                    Example opportunity
                  </span>
                  <span className="rounded border border-[#2E2E2E] bg-[#111111] px-2.5 py-0.5 font-mono text-[12px] font-medium text-white">
                    Score {current.score}/100
                  </span>
                </div>

                <h4 className="mt-3 text-lg font-medium text-white">
                  {current.title}
                </h4>

                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <StatusBadge status={current.status} />
                  <span className="rounded-[6px] border border-[#262626] bg-[#111111] px-2 py-0.5 font-mono text-[11px] text-[#D4D4D4]">
                    {current.strength}
                  </span>
                </div>

                <p className="mt-3 text-[13px] leading-relaxed text-[#A1A1A1]">
                  {current.summary}
                </p>

                <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-[#262626] pt-4">
                  <div>
                    <dt className="font-mono text-[11px] text-[#737373]">Discussions</dt>
                    <dd className="mt-0.5 font-mono text-xl font-medium text-white">
                      {current.discussions}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11px] text-[#737373]">Platforms</dt>
                    <dd className="mt-0.5 font-mono text-xl font-medium text-white">
                      {current.platforms}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11px] text-[#737373]">Months old</dt>
                    <dd className="mt-0.5 font-mono text-xl font-medium text-white">
                      {current.age}
                    </dd>
                  </div>
                </dl>

                <p className="mt-4 font-mono text-[11px] text-[#737373]">
                  Illustrative example, not live scan data.
                </p>
              </div>

              <div className="flex flex-col justify-center lg:col-span-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#737373]">
                  Evidence assessment factors
                </p>
                <ul className="mt-3 space-y-2.5">
                  {SCORE_CRITERIA.map((criterion) => (
                    <li
                      key={criterion}
                      className="flex items-center gap-2.5 text-[13px] text-[#D4D4D4]"
                    >
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-white" aria-hidden="true" />
                      <span>{criterion}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  )
}
