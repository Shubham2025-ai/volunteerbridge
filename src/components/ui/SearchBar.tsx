'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, MapPin, Tag, DollarSign } from 'lucide-react'
import { CATEGORY_LABELS } from '@/types'
import type { WorkCategory, CompensationType } from '@/types'

interface SearchBarProps {
  initialCity?: string
  initialCategory?: string
  initialComp?: string
  initialQ?: string
  compact?: boolean
}

export default function SearchBar({
  initialCity = '',
  initialCategory = '',
  initialComp = '',
  initialQ = '',
  compact = false,
}: SearchBarProps) {
  const router = useRouter()
  const [city, setCity] = useState(initialCity)
  const [category, setCategory] = useState(initialCategory)
  const [comp, setComp] = useState(initialComp)
  const [q, setQ] = useState(initialQ)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (city) params.set('city', city)
    if (category) params.set('category', category)
    if (comp) params.set('comp', comp)
    router.push(`/search?${params.toString()}`)
  }

  if (compact) {
    return (
      <form onSubmit={handleSearch} className="flex gap-2 w-full">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-forest-400" />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Search opportunities..."
            className="input pl-9"
          />
        </div>
        <button type="submit" className="btn-primary whitespace-nowrap">Search</button>
      </form>
    )
  }

  return (
    <form onSubmit={handleSearch} className="bg-white rounded-2xl shadow-lg border border-forest-100 p-4 w-full">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {/* Keyword */}
        <div className="md:col-span-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-forest-400" />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Keywords, skills..."
            className="input pl-9"
          />
        </div>

        {/* City */}
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-forest-400" />
          <input
            value={city}
            onChange={e => setCity(e.target.value)}
            placeholder="City (e.g. Pune)"
            className="input pl-9"
          />
        </div>

        {/* Category */}
        <div className="relative">
          <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-forest-400" />
          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
            className="input pl-9 appearance-none cursor-pointer"
          >
            <option value="">All Categories</option>
            {(Object.entries(CATEGORY_LABELS) as [WorkCategory, string][]).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>

        {/* Compensation */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-forest-400" />
            <select
              value={comp}
              onChange={e => setComp(e.target.value)}
              className="input pl-9 appearance-none cursor-pointer"
            >
              <option value="">Any Pay</option>
              <option value="unpaid">Volunteer</option>
              <option value="stipend">Stipend</option>
              <option value="paid_hourly">Paid Hourly</option>
              <option value="paid_fixed">Fixed Pay</option>
            </select>
          </div>
          <button type="submit" className="btn-primary whitespace-nowrap px-5">
            <Search className="w-4 h-4" />
            <span className="hidden sm:inline">Search</span>
          </button>
        </div>
      </div>
    </form>
  )
}
