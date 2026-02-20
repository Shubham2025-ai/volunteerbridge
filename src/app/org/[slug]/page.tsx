import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Building2, MapPin, Globe, Users, CheckCircle2, ArrowLeft, Heart, TrendingUp } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import OpportunityCard from '@/components/ui/OpportunityCard'
import type { Opportunity } from '@/types'

export default async function OrgProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: org } = await supabase
    .from('organizations')
    .select('*')
    .eq('slug', slug)
    .neq('status', 'suspended')
    .single()

  if (!org) notFound()

  const { data: opps } = await supabase
    .from('opportunities')
    .select('*, organizations(name, slug, status)')
    .eq('org_id', org.id)
    .eq('status', 'active')
    .order('created_at', { ascending: false })

  // Get all opportunity IDs for this org
  const { data: allOpps } = await supabase
    .from('opportunities')
    .select('id')
    .eq('org_id', org.id)

  // Count total expressions of interest (real impact)
  let totalInterest = 0
  if (allOpps && allOpps.length > 0) {
    const { count } = await supabase
      .from('expressions_of_interest')
      .select('*', { count: 'exact', head: true })
      .in('opportunity_id', allOpps.map(o => o.id))
    totalInterest = count || 0
  }

  const totalRoles = allOpps?.length || 0

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        <Link href="/org" className="inline-flex items-center gap-2 text-sm text-forest-500 hover:text-forest-900 mb-8 group transition-colors">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          All organizations
        </Link>

        <div className="bg-forest-950 rounded-2xl p-8 mb-6">
          <div className="flex flex-col sm:flex-row items-start gap-5">
            <div className="w-20 h-20 bg-forest-700 rounded-2xl flex items-center justify-center shrink-0">
              {org.logo_url ? (
                <img src={org.logo_url} alt={org.name} className="w-20 h-20 rounded-2xl object-cover" />
              ) : (
                <Building2 className="w-10 h-10 text-amber-300" />
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <h1 className="font-display text-3xl font-bold text-cream-50">{org.name}</h1>
                {org.status === 'verified' && (
                  <span className="flex items-center gap-1 bg-forest-600/50 text-forest-200 rounded-full px-2.5 py-0.5 text-xs font-semibold">
                    <CheckCircle2 className="w-3 h-3" /> Verified
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-4 text-sm text-forest-300 mb-4">
                <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />{org.city}</span>
                {org.website && (
                  <a href={org.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-cream-50 transition-colors">
                    <Globe className="w-3.5 h-3.5" />{new URL(org.website).hostname}
                  </a>
                )}
                <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" />{org.volunteer_count?.toLocaleString() || 0} volunteers</span>
              </div>
              {org.mission && <p className="text-forest-300 text-sm leading-relaxed max-w-lg">{org.mission}</p>}
            </div>
          </div>
        </div>

        {/* Impact counter */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-center">
            <Heart className="w-6 h-6 text-amber-500 mx-auto mb-2 fill-amber-400" />
            <div className="font-display text-3xl font-bold text-amber-700">{totalInterest}</div>
            <div className="text-xs text-amber-600 mt-1 font-medium">People Interested</div>
          </div>
          <div className="bg-forest-50 border border-forest-200 rounded-2xl p-5 text-center">
            <TrendingUp className="w-6 h-6 text-forest-500 mx-auto mb-2" />
            <div className="font-display text-3xl font-bold text-forest-800">{totalRoles}</div>
            <div className="text-xs text-forest-600 mt-1 font-medium">Roles Posted</div>
          </div>
          <div className="bg-forest-50 border border-forest-200 rounded-2xl p-5 text-center">
            <Users className="w-6 h-6 text-forest-500 mx-auto mb-2" />
            <div className="font-display text-3xl font-bold text-forest-800">{opps?.length || 0}</div>
            <div className="text-xs text-forest-600 mt-1 font-medium">Active Listings</div>
          </div>
        </div>

        {org.description && org.description !== org.mission && (
          <div className="bg-white rounded-2xl border border-forest-100 p-7 mb-8">
            <h2 className="font-display text-xl font-semibold text-forest-900 mb-3">About</h2>
            <p className="text-forest-700 leading-relaxed text-sm whitespace-pre-line">{org.description}</p>
          </div>
        )}

        <div>
          <h2 className="font-display text-2xl font-semibold text-forest-900 mb-5">
            Open Opportunities
            <span className="ml-3 text-base font-normal text-forest-400">({opps?.length || 0})</span>
          </h2>

          {(!opps || opps.length === 0) ? (
            <div className="text-center py-12 bg-forest-50 rounded-2xl border border-dashed border-forest-200">
              <p className="text-forest-400 text-sm">No active listings at this time.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-5">
              {(opps as Opportunity[]).map(opp => (
                <OpportunityCard key={opp.id} opportunity={opp} />
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  )
}