import { createClient } from '@/lib/supabase/server'
import OpportunityCard from '@/components/ui/OpportunityCard'
import Link from 'next/link'
import { SlidersHorizontal } from 'lucide-react'
import type { Opportunity, WorkCategory, CompensationType } from '@/types'

const PAGE_SIZE = 12

interface SearchResultsProps {
  searchParams: {
    q?: string
    city?: string
    category?: string
    comp?: string
    page?: string
  }
}

export default async function SearchResults({ searchParams }: SearchResultsProps) {
  const supabase = await createClient()
  const page = Number(searchParams.page || 1)
  const from = (page - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1

  let query = supabase
    .from('opportunities')
    .select('*, organizations(id, name, slug, status, logo_url)', { count: 'exact' })
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .range(from, to)

  if (searchParams.q) {
    query = query.textSearch('search_vector', searchParams.q)
  }
  if (searchParams.city) {
    query = query.ilike('city', `%${searchParams.city}%`)
  }
  if (searchParams.category) {
    query = query.eq('category', searchParams.category as WorkCategory)
  }
  if (searchParams.comp) {
    query = query.eq('compensation_type', searchParams.comp as CompensationType)
  }

  const { data: opportunities, count, error } = await query

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-forest-500">Error loading opportunities. Please try again.</p>
      </div>
    )
  }

  const totalPages = Math.ceil((count || 0) / PAGE_SIZE)

  if (!opportunities || opportunities.length === 0) {
    return (
      <div className="text-center py-24">
        <div className="text-5xl mb-4">🔍</div>
        <h3 className="font-display text-xl font-semibold text-forest-900 mb-2">No opportunities found</h3>
        <p className="text-forest-500 mb-6">Try adjusting your filters or browse all opportunities.</p>
        <Link href="/search" className="btn-primary">Clear filters</Link>
      </div>
    )
  }

  return (
    <div>
      {/* Results header */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-forest-600">
          Showing <span className="font-semibold text-forest-900">{from + 1}–{Math.min(to + 1, count || 0)}</span> of{' '}
          <span className="font-semibold text-forest-900">{count}</span> opportunities
        </p>
        <div className="flex items-center gap-2 text-sm text-forest-500">
          <SlidersHorizontal className="w-4 h-4" />
          Sorted by: Newest
        </div>
      </div>

      {/* Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
        {(opportunities as Opportunity[]).map((opp) => (
          <OpportunityCard key={opp.id} opportunity={opp} />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
            const params = new URLSearchParams(searchParams as Record<string, string>)
            params.set('page', String(p))
            return (
              <Link
                key={p}
                href={`/search?${params.toString()}`}
                className={`w-10 h-10 flex items-center justify-center rounded-lg text-sm font-medium transition-all ${
                  p === page
                    ? 'bg-forest-700 text-cream-50'
                    : 'bg-white border border-forest-200 text-forest-700 hover:border-forest-400'
                }`}
              >
                {p}
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
