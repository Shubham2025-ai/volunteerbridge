import { notFound } from 'next/navigation'
import Link from 'next/link'
import { MapPin, Clock, Users, Calendar, ArrowLeft, ExternalLink, Building2, CheckCircle2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import ExpressInterestForm from './ExpressInterestForm'
import ShareButton from './ShareButton'
import RelatedOpportunities from './RelatedOpportunities'
import { formatCompensation, timeAgo } from '@/lib/utils'
import { CATEGORY_LABELS, COMMITMENT_LABELS, CATEGORY_COLORS } from '@/types'
import type { WorkCategory, CommitmentType } from '@/types'
import { cn } from '@/lib/utils'

export default async function OpportunityPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: opp } = await supabase
    .from('opportunities')
    .select('*, organizations(*)')
    .eq('id', id)
    .single()

  if (!opp) notFound()

  const org = opp.organizations as any
  const spotsLeft = opp.positions_available - opp.positions_filled

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        <Link href="/search" className="inline-flex items-center gap-2 text-sm text-forest-500 hover:text-forest-900 mb-8 group transition-colors">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to search
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl border border-forest-100 p-7">
              <div className="flex flex-wrap gap-2 mb-4">
                <span className={cn('badge', CATEGORY_COLORS[opp.category as WorkCategory])}>
                    {CATEGORY_LABELS[opp.category as WorkCategory]}
                </span>
                <span className={cn(
                  'badge',
                  opp.compensation_type === 'unpaid' ? 'bg-forest-100 text-forest-700' : 'bg-amber-100 text-amber-800'
                )}>
                  {formatCompensation(opp.compensation_type, opp.compensation_amount, opp.compensation_currency)}
                </span>
                {spotsLeft <= 3 && spotsLeft > 0 && (
                  <span className="badge bg-red-100 text-red-700">
                    Only {spotsLeft} spot{spotsLeft !== 1 ? 's' : ''} left!
                  </span>
                )}
              </div>

              <div className="flex items-start justify-between gap-4">
                <h1 className="font-display text-3xl font-bold text-forest-900 mb-3">{opp.title}</h1>
                <ShareButton title={opp.title} orgName={org?.name} id={opp.id} />
              </div>

              {org && (
                <Link href={`/org/${org.slug}`} className="flex items-center gap-2 text-forest-600 hover:text-forest-900 mb-5 w-fit group transition-colors">
                  <div className="w-7 h-7 bg-forest-100 rounded-lg flex items-center justify-center">
                    <Building2 className="w-4 h-4 text-forest-500" />
                  </div>
                  <span className="font-medium text-sm">{org.name}</span>
                  {org.status === 'verified' && <CheckCircle2 className="w-4 h-4 text-forest-500" />}
                </Link>
              )}

              <div className="grid sm:grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2 text-forest-600">
                  <MapPin className="w-4 h-4 text-forest-400 shrink-0" />
                  {opp.city}
                </div>
                <div className="flex items-center gap-2 text-forest-600">
                  <Clock className="w-4 h-4 text-forest-400 shrink-0" />
                  {COMMITMENT_LABELS[opp.commitment as CommitmentType]}
                  {opp.commitment_hours_per_week && ` · ${opp.commitment_hours_per_week} hrs/week`}
                </div>
                <div className="flex items-center gap-2 text-forest-600">
                  <Users className="w-4 h-4 text-forest-400 shrink-0" />
                  {opp.positions_available} position{opp.positions_available !== 1 ? 's' : ''} available
                </div>
                {opp.start_date && (
                  <div className="flex items-center gap-2 text-forest-600">
                    <Calendar className="w-4 h-4 text-forest-400 shrink-0" />
                    Starts {new Date(opp.start_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-forest-100 p-7">
              <h2 className="font-display text-xl font-semibold text-forest-900 mb-4">About this role</h2>
              <div className="text-forest-700 leading-relaxed whitespace-pre-line text-sm">
                {opp.description}
              </div>
            </div>

            {opp.skills_required && opp.skills_required.length > 0 && (
              <div className="bg-white rounded-2xl border border-forest-100 p-7">
                <h2 className="font-display text-xl font-semibold text-forest-900 mb-4">Skills wanted</h2>
                <div className="flex flex-wrap gap-2">
                  {opp.skills_required.map((skill: string) => (
                    <span key={skill} className="badge bg-forest-50 text-forest-700 border border-forest-200">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Related opportunities */}
            <RelatedOpportunities
              currentId={opp.id}
              category={opp.category}
              city={opp.city}
            />
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-forest-100 p-6 sticky top-24">
              <h2 className="font-display text-lg font-semibold text-forest-900 mb-1">Interested?</h2>
              <p className="text-xs text-forest-500 mb-5">
                Express your interest and {org?.name || 'the organization'} will get back to you.
              </p>
              {opp.application_url ? (
                <a href={opp.application_url} target="_blank" rel="noopener noreferrer" className="btn-primary w-full justify-center">
                  Apply Now <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <ExpressInterestForm opportunityId={opp.id} orgName={org?.name} />
              )}
              <p className="text-xs text-forest-400 text-center mt-4">
                Posted {timeAgo(opp.created_at)}
              </p>
            </div>

            {org && (
              <div className="bg-forest-50 rounded-2xl border border-forest-100 p-6">
                <h3 className="font-display font-semibold text-forest-900 mb-3">About the org</h3>
                <p className="text-sm text-forest-600 leading-relaxed mb-4 line-clamp-3">
                  {org.description || org.mission || 'A community organization making a difference locally.'}
                </p>
                <Link href={`/org/${org.slug}`} className="text-sm font-semibold text-forest-700 hover:text-forest-900 transition-colors flex items-center gap-1">
                  View profile <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}