import { motion } from 'framer-motion'

interface InlineLoaderProps {
  label: string
}

export function InlinePulseLoader({ label }: InlineLoaderProps) {
  return (
    <div className="flex items-center gap-3 py-1">
      <div className="flex items-center gap-1" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-1.5 w-1.5 rounded-full bg-white"
            animate={{ opacity: [0.25, 1, 0.25], scale: [0.85, 1.1, 0.85] }}
            transition={{
              duration: 1.1,
              repeat: Infinity,
              delay: i * 0.18,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>
      <span className="font-mono text-[12px] text-[#D4D4D4]">{label}</span>
    </div>
  )
}

export function RepositoryPreviewSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Fetching repository metadata"
      className="issuex-shimmer rounded-[8px] border border-[#2E2E2E] bg-[#0B0B0B] p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] sm:p-6"
    >
      <InlinePulseLoader label="Fetching repository metadata from GitHub..." />
      <div className="mt-5 space-y-3 border-t border-[#262626] pt-5">
        <div className="h-5 w-48 rounded bg-[#161616]" />
        <div className="h-4 w-full max-w-lg rounded bg-[#141414]" />
        <div className="grid grid-cols-2 gap-4 pt-3 sm:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <div className="h-3 w-20 rounded bg-[#161616]" />
              <div className="h-4 w-16 rounded bg-[#1B1B1B]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function CardListSkeleton({
  count = 3,
  label = 'Loading...',
}: {
  count?: number
  label?: string
}) {
  return (
    <div aria-busy="true" aria-label={label} className="space-y-3">
      <div className="px-1">
        <InlinePulseLoader label={label} />
      </div>
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="issuex-shimmer rounded-[8px] border border-[#2E2E2E] bg-[#0B0B0B] p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row">
            <div className="flex-1 space-y-2.5">
              <div className="h-3.5 w-36 rounded bg-[#171717]" />
              <div className="h-5 w-3/4 rounded bg-[#1C1C1C]" />
              <div className="h-4 w-full max-w-xl rounded bg-[#141414]" />
            </div>
            <div className="h-6 w-28 shrink-0 rounded bg-[#171717]" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function OpportunityDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading opportunity details" className="space-y-4">
      <div className="issuex-shimmer rounded-[8px] border border-[#2E2E2E] bg-[#0B0B0B] p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] sm:p-6">
        <InlinePulseLoader label="Loading opportunity details and evidence..." />
        <div className="mt-5 space-y-3 border-t border-[#262626] pt-5">
          <div className="flex gap-2">
            <div className="h-5 w-32 rounded bg-[#181818]" />
            <div className="h-5 w-20 rounded bg-[#151515]" />
          </div>
          <div className="h-7 w-3/4 rounded bg-[#1C1C1C]" />
          <div className="h-4 w-full max-w-2xl rounded bg-[#141414]" />
          <div className="grid grid-cols-2 gap-3 pt-3 sm:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="rounded-[6px] border border-[#262626] bg-[#111111] p-3 space-y-2">
                <div className="h-3 w-20 rounded bg-[#191919]" />
                <div className="h-5 w-14 rounded bg-[#202020]" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="issuex-shimmer rounded-[8px] border border-[#2E2E2E] bg-[#0B0B0B] p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]">
        <div className="h-4 w-40 rounded bg-[#181818]" />
        <div className="mt-3 h-4 w-full max-w-xl rounded bg-[#141414]" />
      </div>
    </div>
  )
}
