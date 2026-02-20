import Link from 'next/link'
import { Building2, MapPin, CheckCircle2, Users, ArrowRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { CATEGORY_LABELS } from '@/types'

export default async function OrgsPage() {
  const supabase = await createClient()
  const { data: orgs } = await supabase
    .from('organizations')
    .select('*, opportunities(count)')
    .neq('status', 'suspended')
    .order('volunteer_count', { ascending: false })
    .limit(24)

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-20 bg-forest-950 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <p className="text-xs font-mono font-medium text-forest-400 uppercase tracking-widest mb-2">Directory</p>
          <h1 className="font-display text-4xl font-bold text-cream-50 mb-3">Organizations</h1>
          <p className="text-forest-300 max-w-md">Discover NGOs, community centers, and organizations making a difference near you.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {(!orgs || orgs.length === 0) ? (
          <div className="text-center py-20">
            <Building2 className="w-12 h-12 text-forest-200 mx-auto mb-4" />
            <h3 className="font-display text-xl font-semibold text-forest-900 mb-2">No organizations yet</h3>
            <p className="text-forest-500 mb-6">Be the first to register your organization.</p>
            <Link href="/post" className="btn-primary">Register Organization</Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {orgs.map((org: any) => (
              <Link key={org.id} href={`/org/${org.slug}`}>
                <div className="card p-6 h-full group cursor-pointer">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 bg-forest-100 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-forest-200 transition-colors">
                      {org.logo_url ? (
                        <img src={org.logo_url} alt="" className="w-12 h-12 rounded-xl object-cover" />
                      ) : (
                        <Building2 className="w-6 h-6 text-forest-500" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-display font-semibold text-forest-900 group-hover:text-forest-700 transition-colors truncate">
                          {org.name}
                        </h3>
                        {org.status === 'verified' && (
                          <CheckCircle2 className="w-4 h-4 text-forest-500 shrink-0" />
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-forest-400 mt-0.5">
                        <MapPin className="w-3 h-3" />
                        {org.city}
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-forest-600 line-clamp-2 mb-4 leading-relaxed">
                    {org.description || org.mission || 'A community organization making a difference locally.'}
                  </p>

                  <div className="flex items-center justify-between text-xs text-forest-500">
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {org.volunteer_count.toLocaleString()} volunteers
                    </span>
                    {org.category && (
                      <span className="badge bg-forest-50 text-forest-600">
                        {CATEGORY_LABELS[org.category as keyof typeof CATEGORY_LABELS]}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* CTA to register */}
        <div className="mt-12 text-center border-t border-forest-100 pt-12">
          <h3 className="font-display text-xl font-semibold text-forest-900 mb-2">Is your organization missing?</h3>
          <p className="text-forest-500 text-sm mb-5">Register for free and start posting volunteer and community work opportunities.</p>
          <Link href="/post" className="btn-primary">
            Register & Post Roles <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
      <Footer />
    </div>
  )
}
