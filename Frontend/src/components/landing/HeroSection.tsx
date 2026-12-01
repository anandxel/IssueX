import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { RepoUrlForm } from '@/components/common/RepoUrlForm'

export function HeroSection() {
  const navigate = useNavigate()

  const handleAnalyze = (normalizedUrl: string) => {
    navigate('/dashboard/scan', {
      state: { repositoryUrl: normalizedUrl },
    })
  }

  return (
    <section className="relative overflow-hidden border-b border-[#262626]">
      <div className="mx-auto max-w-4xl px-4 pb-14 pt-14 text-center sm:px-6 sm:pb-18 sm:pt-20">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#2E2E2E] bg-[#0B0B0B] px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-[#A1A1A1]">
            Open-source problem discovery
          </p>

          <h1 className="font-serif text-4xl font-normal tracking-[-0.02em] text-white sm:text-6xl sm:leading-[1.06]">
            Find the bugs nobody has reported.
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#A1A1A1] sm:text-[17px]">
            Discover real developer complaints hidden across forums and communities.
            Verify what&apos;s already tracked on GitHub and uncover meaningful
            open-source contribution opportunities.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-8 max-w-xl"
        >
          <RepoUrlForm
            buttonLabel="Analyze Repository"
            helperText="Explore overlooked issues. Find your next contribution."
            onValidSubmit={handleAnalyze}
          />
        </motion.div>
      </div>
    </section>
  )
}
