import { useState, type FormEvent } from 'react'
import { AlertCircle } from 'lucide-react'
import { validateGitHubRepoUrl } from '@/lib/validation'

interface RepoUrlFormProps {
  initialValue?: string
  buttonLabel: string
  placeholder?: string
  helperText?: string
  onValidSubmit: (normalizedUrl: string) => void
  inputRef?: React.RefObject<HTMLInputElement | null>
  compact?: boolean
}

export function RepoUrlForm({
  initialValue = '',
  buttonLabel,
  placeholder = 'https://github.com/owner/repository',
  helperText,
  onValidSubmit,
  inputRef,
  compact = false,
}: RepoUrlFormProps) {
  const [value, setValue] = useState(initialValue)
  const [error, setError] = useState<string | null>(null)

  // Keep synced when parent updates initialValue (e.g., recommended repo prefill)
  const [prevInitial, setPrevInitial] = useState(initialValue)
  if (initialValue !== prevInitial) {
    setPrevInitial(initialValue)
    setValue(initialValue)
    setError(null)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const result = validateGitHubRepoUrl(value)
    if (!result.valid || !result.normalizedUrl) {
      setError(result.error ?? 'Invalid GitHub repository URL.')
      return
    }
    setError(null)
    onValidSubmit(result.normalizedUrl)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full">
      <div
        className={`flex flex-col gap-2 sm:flex-row sm:items-center rounded-[8px] border bg-[#0B0B0B] p-1.5 transition-colors ${
          error
            ? 'border-red-500/50 focus-within:border-red-400'
            : 'border-[#262626] focus-within:border-[#525252]'
        }`}
      >
        <label htmlFor={compact ? 'dashboard-repo-input' : 'hero-repo-input'} className="sr-only">
          GitHub repository URL
        </label>
        <input
          ref={inputRef}
          id={compact ? 'dashboard-repo-input' : 'hero-repo-input'}
          type="url"
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            if (error) setError(null)
          }}
          placeholder={placeholder}
          autoComplete="off"
          spellCheck={false}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'repo-url-error' : undefined}
          className="w-full bg-transparent px-3 py-2 font-mono text-sm text-[#F5F5F5] placeholder:text-[#737373] focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex shrink-0 items-center justify-center rounded-[6px] bg-[#F5F5F5] px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-white active:bg-[#E5E5E5] cursor-pointer"
        >
          <span>{buttonLabel}</span>
        </button>
      </div>

      {error ? (
        <p
          id="repo-url-error"
          role="alert"
          className="mt-2 flex items-center gap-1.5 text-left text-xs text-red-400"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p className="mt-2.5 text-xs text-[#737373]">{helperText}</p>
      ) : null}
    </form>
  )
}
