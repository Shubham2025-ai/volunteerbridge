import { Suspense } from 'react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import SearchBar from '@/components/ui/SearchBar'
import SearchResults from './SearchResults'
import SearchPageClient from './SearchPageClient'

interface SearchPageProps {
  searchParams: Promise<{
    q?: string
    city?: string
    category?: string
    comp?: string
    page?: string
    view?: string
  }>
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-20 bg-forest-950 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <h1 className="font-display text-3xl font-bold text-cream-50 mb-6">
            {params.q
              ? `Results for "${params.q}"`
              : params.city
              ? `Opportunities in ${params.city}`
              : 'All Opportunities'}
          </h1>
          <SearchBar
            initialQ={params.q}
            initialCity={params.city}
            initialCategory={params.category}
            initialComp={params.comp}
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <SearchPageClient searchParams={params} />
      </div>

      <Footer />
    </div>
  )
}