import type { OpportunityStatus, DifficultyLevel } from '@/types'

interface StatusBadgeProps {
  status: OpportunityStatus
}

const STATUS_STYLES: Record<
  OpportunityStatus,
  { dot: string; text: string; border: string }
> = {
  'Potentially untracked': {
    dot: 'bg-emerald-400',
    text: 'text-emerald-300',
    border: 'border-emerald-500/25 bg-emerald-500/5',
  },
  'Needs verification': {
    dot: 'bg-amber-400',
    text: 'text-amber-300',
    border: 'border-amber-500/25 bg-amber-500/5',
  },
  'Already tracked': {
    dot: 'bg-[#737373]',
    text: 'text-[#A1A1A1]',
    border: 'border-[#262626] bg-[#111111]',
  },
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const style = STATUS_STYLES[status]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[6px] border px-2 py-0.5 font-mono text-[11px] leading-4 ${style.border} ${style.text}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      {status}
    </span>
  )
}

interface DifficultyTagProps {
  difficulty: DifficultyLevel
}

export function DifficultyTag({ difficulty }: DifficultyTagProps) {
  return (
    <span className="inline-flex items-center rounded-[6px] border border-[#262626] bg-[#0B0B0B] px-2 py-0.5 font-mono text-[11px] leading-4 text-[#A1A1A1]">
      {difficulty}
    </span>
  )
}
