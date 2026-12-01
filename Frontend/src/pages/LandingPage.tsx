import { Navbar } from '@/components/landing/Navbar'
import { HeroSection } from '@/components/landing/HeroSection'
import { ProblemSection } from '@/components/landing/ProblemSection'
import { HowItWorksSection } from '@/components/landing/HowItWorksSection'
import { ProductPreviewSection } from '@/components/landing/ProductPreviewSection'
import { DifferentiatorSection } from '@/components/landing/DifferentiatorSection'
import { FinalCtaSection } from '@/components/landing/FinalCtaSection'
import { Footer } from '@/components/landing/Footer'

export function LandingPage() {
  return (
    <div className="min-h-screen bg-black text-[#F5F5F5]">
      <Navbar />
      <main>
        <HeroSection />
        <ProblemSection />
        <HowItWorksSection />
        <ProductPreviewSection />
        <DifferentiatorSection />
        <FinalCtaSection />
      </main>
      <Footer />
    </div>
  )
}
