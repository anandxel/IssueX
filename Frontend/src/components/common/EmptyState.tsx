import { Link } from 'react-router-dom'

interface EmptyStateProps {
  title: string
  description: string
  actionLabel?: string
  actionTo?: string
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionTo,
}: EmptyStateProps) {
  return (
    <div className="rounded-[8px] border border-[#262626] bg-[#0B0B0B] px-6 py-12 text-center">
      <h3 className="text-[15px] font-medium text-[#F5F5F5]">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-[#A1A1A1]">
        {description}
      </p>
      {actionLabel && actionTo && (
        <div className="mt-6">
          <Link
            to={actionTo}
            className="inline-flex items-center rounded-[6px] bg-[#F5F5F5] px-4 py-2 text-[13px] font-medium text-black transition-colors hover:bg-white"
          >
            <span>{actionLabel}</span>
          </Link>
        </div>
      )}
    </div>
  )
}
