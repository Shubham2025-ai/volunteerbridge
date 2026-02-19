'use client'
import { useState, useEffect } from 'react'
import { LayoutGrid, Map } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import OpportunityCard from '@/components/ui/OpportunityCard'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import type { Opportunity, WorkCategory, CompensationType } from '@/types'
import { SlidersHorizontal } from 'lucide-react'

const MapView = dynamic(() => import('./MapView'), { ssr: false })

const PAGE_SIZE = 12

interface Props {
  searchParams: {
    q?: string
    city?: string
    category?: string
    comp?: string
    page?: string
  }
}

export default function SearchPageClient({ searchParams }: Props) {
  const [view, setView] = useState<'grid' | 'map'>('grid')
  const [opportunities, setOpportunities] = useState<Opportunity[]>([])
  const [count, setCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  const page = Number(searchParams.page || 1)
  const from = (page - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      let query = supabase
        .from('opportunities')
        .select('*, organizations(id, name, slug, status, logo_url)', { count: 'exact' })
        .eq('status', 'active')
        .order('created_at', { ascending: false })

      if (view === 'grid') query = query.range(from, to)
      else query = query.limit(100) // Load more for map

      if (searchParams.q) query = query.textSearch('search_vector', searchParams.q)
      if (searchParams.city) query = query.ilike('city', `%${searchParams.city}%`)
      if (searchParams.category) query = query.eq('category', searchParams.category as WorkCategory)
      if (searchParams.comp) query = query.eq('compensation_type', searchParams.comp as CompensationType)

      const { data, count: total } = await query
      setOpportunities((data as Opportunity[]) || [])
      setCount(total || 0)
      setLoading(false)
    }
    load()
  }, [searchParams, view])

  const totalPages = Math.ceil(count / PAGE_SIZE)

  return (
    <div>
      {/* View toggle + results count */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-forest-600">
          <span className="font-semibold text-forest-900">{count}</span> opportunities found
        </p>

        <div className="flex items-center gap-2">
          <div className="flex bg-forest-50 rounded-xl p-1 border border-forest-100">
            <button
              onClick={() => setView('grid')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                view === 'grid' ? 'bg-white text-forest-900 shadow-sm' : 'text-forest-500 hover:text-forest-700'
              }`}
            >
              <LayoutGrid className="w-4 h-4" /> Grid
            </button>
            <button
              onClick={() => setView('map')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                view === 'map' ? 'bg-white text-forest-900 shadow-sm' : 'text-forest-500 hover:text-forest-700'
              }`}
            >
              <Map className="w-4 h-4" /> Map
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-forest-100 p-5 animate-pulse">
              <div className="flex gap-2 mb-3">
                <div className="h-5 w-20 bg-forest-100 rounded-full" />
                <div className="h-5 w-24 bg-forest-100 rounded-full" />
              </div>
              <div className="h-6 bg-forest-100 rounded mb-2 w-3/4" />
              <div className="h-4 bg-forest-50 rounded mb-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : opportunities.length === 0 ? (
        <div className="text-center py-24">
          <div className="text-5xl mb-4">🔍</div>
          <h3 className="font-display text-xl font-semibold text-forest-900 mb-2">No opportunities found</h3>
          <p className="text-forest-500 mb-6">Try adjusting your filters or browse all opportunities.</p>
          <Link href="/search" className="btn-primary">Clear filters</Link>
        </div>
      ) : view === 'map' ? (
        <MapView opportunities={opportunities} />
      ) : (
        <>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
            {opportunities.map(opp => (
              <OpportunityCard key={opp.id} opportunity={opp} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => {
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
        </>
      )}
    </div>
  )
}