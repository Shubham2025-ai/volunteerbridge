import Link from 'next/link'
import { ArrowRight, Heart, Building2, Users, Sparkles } from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import SearchBar from '@/components/ui/SearchBar'
import { createClient } from '@/lib/supabase/server'

const CATEGORIES = [
  { icon: '📚', label: 'Education', href: '/search?category=education' },
  { icon: '🌱', label: 'Environment', href: '/search?category=environment' },
  { icon: '🏥', label: 'Health', href: '/search?category=health' },
  { icon: '👶', label: 'Youth', href: '/search?category=youth' },
  { icon: '🍲', label: 'Food & Hunger', href: '/search?category=food' },
  { icon: '⚖️', label: 'Legal Aid', href: '/search?category=legal' },
  { icon: '💻', label: 'Technology', href: '/search?category=technology' },
  { icon: '🎨', label: 'Arts & Culture', href: '/search?category=arts' },
]

const TESTIMONIALS = [
  {
    name: 'Priya Sharma',
    city: 'Pune',
    role: 'Teaching Volunteer',
    quote: 'Found a math tutoring role 2km from my home within minutes. VolunteerBridge made it effortless.',
    avatar: 'PS',
  },
  {
    name: 'Rahul Mehta',
    city: 'Mumbai',
    role: 'Community Health Worker',
    quote: "Got a paid community health role through VB. It turned into a career I'm truly proud of.",
    avatar: 'RM',
  },
  {
    name: 'Deepa Nair',
    city: 'Bangalore',
    role: 'NGO Coordinator',
    quote: 'We filled 3 open volunteer positions in the first week of posting. Incredible reach.',
    avatar: 'DN',
  },
]

export default async function HomePage() {
  const supabase = await createClient()
  const [oppsRes, orgsRes, citiesRes] = await Promise.all([
    supabase.from('opportunities').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('organizations').select('*', { count: 'exact', head: true }).neq('status', 'suspended'),
    supabase.from('opportunities').select('city').eq('status', 'active'),
  ])

  const oppCount = oppsRes.count || 0
  const orgCount = orgsRes.count || 0
  const cityCount = new Set(citiesRes.data?.map((o: any) => o.city)).size || 0

  const STATS = [
    { value: oppCount > 0 ? `${oppCount}+` : '0', label: 'Active Opportunities' },
    { value: orgCount > 0 ? `${orgCount}+` : '0', label: 'Organizations' },
    { value: cityCount > 0 ? `${cityCount}+` : '0', label: 'Cities Covered' },
    { value: '100%', label: 'Free to Use' },
  ]

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* HERO */}
      <section className="relative pt-24 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-forest-950 via-forest-900 to-forest-800" />
        <div className="absolute inset-0 bg-noise opacity-30" />
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-amber-400/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-forest-400/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/4" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 bg-forest-800/60 border border-forest-600/40 rounded-full px-4 py-1.5 text-xs font-medium text-amber-300 mb-8 animate-fade-up backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5" />
            India's hyperlocal volunteer & community work platform
          </div>

          <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-bold text-cream-50 leading-[1.05] mb-6 animate-fade-up stagger-1 text-balance">
            Find work that
            <span className="block italic text-amber-400"> actually matters.</span>
          </h1>

          <p className="text-lg text-forest-300 max-w-xl mx-auto mb-10 leading-relaxed animate-fade-up stagger-2">
            Connect with NGOs, community centers, and local organizations offering volunteer roles,
            stipends, and paid community work near you.
          </p>

          <div className="max-w-3xl mx-auto animate-fade-up stagger-3">
            <SearchBar />
          </div>

          <div className="flex flex-wrap justify-center gap-3 mt-6 animate-fade-up stagger-4">
            {['Education', 'Health', 'Environment', 'Youth'].map(cat => (
              <Link
                key={cat}
                href={`/search?category=${cat.toLowerCase()}`}
                className="px-4 py-1.5 bg-forest-800/40 hover:bg-forest-700/60 border border-forest-600/30 rounded-full text-sm text-forest-200 hover:text-cream-50 transition-all backdrop-blur-sm"
              >
                {cat}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* LIVE STATS */}
      <section className="bg-amber-400 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <div className="font-display text-3xl md:text-4xl font-black text-forest-950">
                  {stat.value}
                </div>
                <div className="text-sm font-medium text-forest-800 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BROWSE BY CATEGORY */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-mono font-medium text-forest-500 uppercase tracking-widest mb-2">Explore</p>
            <h2 className="section-title">Browse by cause</h2>
          </div>
          <Link href="/search" className="btn-secondary self-start md:self-auto">
            All opportunities <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.label}
              href={cat.href}
              className="group bg-white rounded-2xl border border-forest-100 p-5 hover:border-forest-300 hover:shadow-md transition-all duration-200 hover:-translate-y-1"
            >
              <span className="text-3xl block mb-3">{cat.icon}</span>
              <div className="font-display font-semibold text-forest-900 group-hover:text-forest-700 transition-colors">
                {cat.label}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-20 bg-forest-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-xs font-mono font-medium text-forest-500 uppercase tracking-widest mb-2">Simple process</p>
            <h2 className="section-title">How VolunteerBridge works</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-forest-100 text-forest-700 rounded-full px-3 py-1 text-xs font-semibold mb-6">
                <Users className="w-3.5 h-3.5" />
                For Seekers
              </div>
              <div className="space-y-6">
                {[
                  { n: '01', title: 'Search nearby', body: 'Filter by city, work type, and compensation preference to find roles that fit your life.' },
                  { n: '02', title: 'Save & compare', body: 'Bookmark opportunities and set up email alerts so you never miss a perfect match.' },
                  { n: '03', title: 'Express interest', body: 'One click to reach the organization. No lengthy applications unless they ask for one.' },
                ].map(step => (
                  <div key={step.n} className="flex gap-4">
                    <span className="font-mono text-2xl font-bold text-amber-400 shrink-0 leading-tight">{step.n}</span>
                    <div>
                      <h3 className="font-display font-semibold text-lg text-forest-900 mb-1">{step.title}</h3>
                      <p className="text-sm text-forest-600 leading-relaxed">{step.body}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link href="/search" className="btn-primary mt-8 inline-flex">
                Start Searching <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div>
              <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-800 rounded-full px-3 py-1 text-xs font-semibold mb-6">
                <Building2 className="w-3.5 h-3.5" />
                For Organizations
              </div>
              <div className="space-y-6">
                {[
                  { n: '01', title: 'Register free', body: 'Create your organization profile in minutes. NGO registration badge available on verification.' },
                  { n: '02', title: 'Post roles', body: 'Fill out a simple form: role title, location, commitment, and compensation. Go live in hours.' },
                  { n: '03', title: 'Manage interest', body: 'Receive applicant contacts via your dashboard or email digest. No third-party gatekeeping.' },
                ].map(step => (
                  <div key={step.n} className="flex gap-4">
                    <span className="font-mono text-2xl font-bold text-amber-400 shrink-0 leading-tight">{step.n}</span>
                    <div>
                      <h3 className="font-display font-semibold text-lg text-forest-900 mb-1">{step.title}</h3>
                      <p className="text-sm text-forest-600 leading-relaxed">{step.body}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link href="/post" className="btn-amber mt-8 inline-flex">
                Post a Role <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-xs font-mono font-medium text-forest-500 uppercase tracking-widest mb-2">Community voices</p>
          <h2 className="section-title">Real people, real impact</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="card p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-forest-700 rounded-full flex items-center justify-center text-amber-300 font-display font-bold text-sm">
                  {t.avatar}
                </div>
                <div>
                  <div className="font-semibold text-forest-900 text-sm">{t.name}</div>
                  <div className="text-xs text-forest-500">{t.role} · {t.city}</div>
                </div>
              </div>
              <p className="text-sm text-forest-700 leading-relaxed italic">"{t.quote}"</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="mx-4 sm:mx-8 mb-20 rounded-3xl bg-forest-900 overflow-hidden relative">
        <div className="absolute inset-0 bg-noise opacity-20" />
        <div className="absolute right-0 top-0 w-80 h-80 bg-amber-400/15 rounded-full blur-3xl" />
        <div className="relative px-8 md:px-16 py-16 flex flex-col md:flex-row items-center gap-8 justify-between">
          <div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-cream-50 mb-3 text-balance">
              Ready to make a difference?
            </h2>
            <p className="text-forest-300 max-w-md">
              Join thousands of people creating impact in their communities. It starts with one search.
            </p>
          </div>
          <div className="flex gap-3 shrink-0 flex-wrap">
            <Link href="/search" className="btn-amber">
              Find Opportunities <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/post" className="btn-secondary">
              Post a Role
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}