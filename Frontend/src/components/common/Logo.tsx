import { Link } from 'react-router-dom'

interface LogoProps {
  to?: string
  size?: 'sm' | 'md'
}

export function Logo({ to = '/', size = 'md' }: LogoProps) {
  const textSize = size === 'sm' ? 'text-[19px]' : 'text-[22px]'

  const content = (
    <span className="inline-flex items-center select-none">
      <span className={`${textSize} font-semibold tracking-tight text-[#F5F5F5]`}>
        IssueX
      </span>
    </span>
  )

  if (to) {
    return (
      <Link
        to={to}
        className="inline-flex items-center rounded-md focus-visible:outline-1 focus-visible:outline-[#F5F5F5]"
        aria-label="IssueX home"
      >
        {content}
      </Link>
    )
  }

  return content
}
