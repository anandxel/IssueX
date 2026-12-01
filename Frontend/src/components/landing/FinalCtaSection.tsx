import { Link } from 'react-router-dom'
import { FadeIn } from '@/components/common/MotionPrimitives'

export function FinalCtaSection() {
  return (
    <section className="border-b border-[#262626] py-14 sm:py-18">
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <FadeIn>
          <h2 className="font-serif text-3xl font-normal tracking-[-0.02em] text-[#F5F5F5] sm:text-5xl">
            Your next open-source contribution starts here.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-[#A1A1A1]">
            Stop scrolling endlessly through issue trackers. Start discovering
            problems worth solving.
          </p>
          <div className="mt-9 flex justify-center">
            <Link
              to="/dashboard"
              className="inline-flex items-center rounded-[6px] bg-[#F5F5F5] px-5 py-2.5 text-[14px] font-medium text-black transition-colors hover:bg-white"
            >
              <span>Open IssueX Dashboard</span>
            </Link>
          </div>
        </FadeIn>
      </div>
    </section>
  )
}
