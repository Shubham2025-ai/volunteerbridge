'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { createClient } from '@/lib/supabase/client'
import { formatCompensation, timeAgo } from '@/lib/utils'
import { CATEGORY_LABELS } from '@/types'
import type { Opportunity, Organization, ExpressionOfInterest } from '@/types'
import { PlusCircle, Loader2, Eye, Archive, Users, Building2, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function OrgDashboard() {
  const router = useRouter()
  const supabase =  createClient()
  const [org, setOrg] = useState<Organization | null>(null)
  const [listings, setListings] = useState<Opportunity[]>([])
  const [eois, setEois] = useState<Record<string, ExpressionOfInterest[]>>({})
  const [loading, setLoading] = useState(true)
  const [selectedListing, setSelectedListing] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth/login'); return }

      const { data: orgData } = await supabase.from('organizations').select('*').eq('admin_id', user.id).single()
      if (!orgData) { router.push('/post'); return }
      setOrg(orgData)

      const { data: opps } = await supabase
        .from('opportunities')
        .select('*')
        .eq('org_id', orgData.id)
        .order('created_at', { ascending: false })
      setListings(opps || [])

      // Load EOIs for all listings
      if (opps && opps.length > 0) {
        const { data: eoiData } = await supabase
          .from('expressions_of_interest')
          .select('*')
          .in('opportunity_id', opps.map((o: Opportunity) => o.id))
          .order('created_at', { ascending: false })
        const grouped: Record<string, ExpressionOfInterest[]> = {}
        eoiData?.forEach((eoi: ExpressionOfInterest) => {
          if (!grouped[eoi.opportunity_id]) grouped[eoi.opportunity_id] = []
          grouped[eoi.opportunity_id].push(eoi)
        })
        setEois(grouped)
      }
      setLoading(false)
    }
    load()
  }, [])

  const handleClose = async (id: string) => {
    await supabase.from('opportunities').update({ status: 'closed' }).eq('id', id)
    setListings(prev => prev.map(l => l.id === id ? { ...l, status: 'closed' } : l))
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-8 h-8 text-forest-500 animate-spin" />
    </div>
  }

  const activeListings = listings.filter(l => l.status === 'active')
  const closedListings = listings.filter(l => l.status !== 'active')
  const totalEois = Object.values(eois).reduce((sum, arr) => sum + arr.length, 0)

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* Org header */}
        <div className="bg-forest-950 rounded-2xl p-7 mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-forest-700 rounded-2xl flex items-center justify-center">
              <Building2 className="w-7 h-7 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-2xl font-bold text-cream-50">{org?.name}</h1>
                {org?.status === 'verified' && <CheckCircle2 className="w-5 h-5 text-forest-400" />}
              </div>
              <p className="text-forest-400 text-sm">{org?.city} · {org?.status === 'pending' ? 'Verification pending' : 'Verified organization'}</p>
            </div>
          </div>
          <Link href="/post" className="btn-amber shrink-0">
            <PlusCircle className="w-4 h-4" />
            Post New Role
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Active Listings', value: activeListings.length, icon: Eye },
            { label: 'Total Applicants', value: totalEois, icon: Users },
            { label: 'Roles Posted', value: listings.length, icon: Archive },
          ].map(stat => (
            <div key={stat.label} className="bg-white rounded-2xl border border-forest-100 p-5 text-center">
              <stat.icon className="w-6 h-6 text-forest-500 mx-auto mb-2" />
              <div className="font-display text-3xl font-bold text-forest-900">{stat.value}</div>
              <div className="text-xs text-forest-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Listings */}
          <div>
            <h2 className="font-display text-xl font-semibold text-forest-900 mb-4">Your Listings</h2>
            <div className="space-y-3">
              {listings.length === 0 ? (
                <div className="bg-white rounded-2xl border border-dashed border-forest-200 p-10 text-center">
                  <p className="text-forest-400 text-sm mb-4">No listings yet.</p>
                  <Link href="/post" className="btn-primary text-xs">Post your first role</Link>
                </div>
              ) : listings.map(listing => (
                <div
                  key={listing.id}
                  onClick={() => setSelectedListing(selectedListing === listing.id ? null : listing.id)}
                  className={cn(
                    'bg-white rounded-xl border p-4 cursor-pointer transition-all',
                    selectedListing === listing.id
                      ? 'border-forest-400 shadow-md'
                      : 'border-forest-100 hover:border-forest-300'
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={cn(
                          'badge text-xs',
                          listing.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                        )}>
                          {listing.status}
                        </span>
                        <span className="badge bg-forest-50 text-forest-600 text-xs">
                          {eois[listing.id]?.length || 0} interested
                        </span>
                      </div>
                      <h3 className="font-semibold text-forest-900 text-sm">{listing.title}</h3>
                      <p className="text-xs text-forest-400 mt-0.5">
                        {CATEGORY_LABELS[listing.category]} · {formatCompensation(listing.compensation_type, listing.compensation_amount)} · {timeAgo(listing.created_at)}
                      </p>
                    </div>
                    {listing.status === 'active' && (
                      <button
                        onClick={e => { e.stopPropagation(); handleClose(listing.id) }}
                        className="text-xs text-forest-400 hover:text-red-500 transition-colors shrink-0"
                      >
                        Close
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* EOIs panel */}
          <div>
            <h2 className="font-display text-xl font-semibold text-forest-900 mb-4">
              {selectedListing
                ? `Applicants for "${listings.find(l => l.id === selectedListing)?.title}"`
                : 'Select a listing to view applicants'}
            </h2>

            {!selectedListing ? (
              <div className="bg-forest-50 rounded-2xl border border-forest-100 p-10 text-center">
                <Users className="w-10 h-10 text-forest-300 mx-auto mb-3" />
                <p className="text-forest-500 text-sm">Click any listing to see who's expressed interest.</p>
              </div>
            ) : (eois[selectedListing] || []).length === 0 ? (
              <div className="bg-white rounded-2xl border border-forest-100 p-10 text-center">
                <p className="text-forest-400 text-sm">No expressions of interest yet for this role.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {(eois[selectedListing] || []).map(eoi => (
                  <div key={eoi.id} className="bg-white rounded-xl border border-forest-100 p-4">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <div className="font-semibold text-forest-900 text-sm">{eoi.name}</div>
                        <a href={`mailto:${eoi.email}`} className="text-xs text-forest-500 hover:text-forest-700 underline">{eoi.email}</a>
                      </div>
                      <span className="text-xs text-forest-400 shrink-0">{timeAgo(eoi.created_at)}</span>
                    </div>
                    {eoi.message && (
                      <p className="text-xs text-forest-600 bg-forest-50 rounded-lg px-3 py-2 leading-relaxed">
                        {eoi.message}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
