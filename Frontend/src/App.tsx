import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '@/lib/queryClient'
import { LandingPage } from '@/pages/LandingPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { ScanRepositoryPage } from '@/pages/ScanRepositoryPage'
import { ScanDetailsPage } from '@/pages/ScanDetailsPage'
import { DiscoverPage } from '@/pages/DiscoverPage'
import { OpportunityDetailsPage } from '@/pages/OpportunityDetailsPage'
import { SavedPage } from '@/pages/SavedPage'

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/dashboard/scan" element={<ScanRepositoryPage />} />
          <Route path="/dashboard/scan/:id" element={<ScanDetailsPage />} />
          <Route path="/dashboard/discover" element={<DiscoverPage />} />
          <Route
            path="/dashboard/opportunities/:id"
            element={<OpportunityDetailsPage />}
          />
          <Route path="/dashboard/saved" element={<SavedPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}

export default App
