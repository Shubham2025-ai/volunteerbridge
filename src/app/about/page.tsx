import Link from 'next/link'
import { Heart, Target, Users, Zap, ArrowRight, Github } from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'

const TEAM = [
  {
    name: 'Shubham Bhukya',
    role: 'Full Stack Developer',
    avatar: 'SB',
    bio: 'Built VolunteerBridge to solve the real problem of finding local volunteer work in India.',
  },
]

const VALUES = [
  {
    icon: Target,
    title: 'Hyperlocal First',
    body: 'We believe impactful work starts in your own neighborhood. Every feature is built around connecting people to opportunities within their city.',
  },
  {
    icon: Users,
    title: 'Community Driven',
    body: 'Organizations of all sizes — from large NGOs to neighborhood groups — can post roles and reach motivated volunteers for free.',
  },
  {
    icon: Zap,
    title: 'Zero Friction',
    body: 'No lengthy applications, no gatekeeping. Find a role, express interest in one click, and let organizations reach out directly.',
  },
]

export default function AboutPage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-24 pb-20 bg-forest-950 overflow-hidden">
        <div className="absolute inset-0 bg-noise opacity-20" />
        <div className="absolute right-0 top-0 w-96 h-96 bg-amber-400/10 rounded-full blur-3xl" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-8">
          <div className="inline-flex items-center gap-2 bg-forest-800/60 border border-forest-600/40 rounded-full px-4 py-1.5 text-xs font-medium text-amber-300 mb-8">
            <Heart className="w-3.5 h-3.5 fill-amber-300" />
            Built for Next Byte Hacks 2026
          </div>
          <h1 className="font-display text-5xl font-bold text-cream-50 mb-6 text-balance">
            Connecting people to work that
            <span className="italic text-amber-400"> actually matters</span>
          </h1>
          <p className="text-forest-300 text-lg leading-relaxed max-w-2xl mx-auto">
            VolunteerBridge is a hyperlocal platform that eliminates the friction of finding 
            meaningful volunteer and paid community work in India. We connect motivated individuals 
            with NGOs, community centers, and local organizations — filtered by city, cause, and compensation.
          </p>
        </div>
      </section>

      {/* Problem we solve */}
      <section className="py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-xs font-mono font-medium text-forest-500 uppercase tracking-widest mb-3">The Problem</p>
            <h2 className="font-display text-3xl font-bold text-forest-900 mb-5">
              Finding local volunteer work is unnecessarily hard
            </h2>
            <div className="space-y-4 text-forest-600 text-sm leading-relaxed">
              <p>
                India has over 3 million NGOs, yet most people who want to volunteer have no idea 
                where to start. Existing platforms like VolunteerMatch are built for Western markets 
                and impossible to filter by Indian cities or compensation type.
              </p>
              <p>
                Organizations waste time managing inbound interest manually. Motivated volunteers 
                give up after hitting dead ends. Meaningful connections never happen.
              </p>
              <p className="font-semibold text-forest-800">
                VolunteerBridge fixes this with a simple, fast, city-first discovery experience.
              </p>
            </div>
          </div>
          <div className="space-y-4">
            {[
              { stat: '3M+', label: 'NGOs in India with open volunteer needs' },
              { stat: '78%', label: 'People who want to volunteer but don\'t know how to start' },
              { stat: '0', label: 'Dedicated hyperlocal platforms serving Indian cities' },
            ].map(item => (
              <div key={item.label} className="bg-forest-50 rounded-2xl p-5 border border-forest-100">
                <div className="font-display text-4xl font-black text-forest-700 mb-1">{item.stat}</div>
                <div className="text-sm text-forest-600">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-forest-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-xs font-mono font-medium text-forest-500 uppercase tracking-widest mb-3">Our Values</p>
            <h2 className="font-display text-3xl font-bold text-forest-900">What we stand for</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {VALUES.map(value => (
              <div key={value.title} className="bg-white rounded-2xl border border-forest-100 p-6">
                <div className="w-10 h-10 bg-forest-100 rounded-xl flex items-center justify-center mb-4">
                  <value.icon className="w-5 h-5 text-forest-600" />
                </div>
                <h3 className="font-display font-semibold text-forest-900 mb-2">{value.title}</h3>
                <p className="text-sm text-forest-600 leading-relaxed">{value.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-xs font-mono font-medium text-forest-500 uppercase tracking-widest mb-3">The Team</p>
          <h2 className="font-display text-3xl font-bold text-forest-900">Built by</h2>
        </div>
        <div className="flex justify-center">
          {TEAM.map(member => (
            <div key={member.name} className="card p-8 text-center max-w-sm">
              <div className="w-20 h-20 bg-forest-700 rounded-2xl flex items-center justify-center text-amber-300 font-display font-bold text-2xl mx-auto mb-4">
                {member.avatar}
              </div>
              <h3 className="font-display text-xl font-bold text-forest-900 mb-1">{member.name}</h3>
              <p className="text-sm text-forest-500 mb-4">{member.role}</p>
              <p className="text-sm text-forest-600 leading-relaxed">{member.bio}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Built with */}
      <section className="py-16 bg-forest-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-forest-400 text-sm mb-6">Built with</p>
          <div className="flex flex-wrap justify-center gap-3 mb-10">
            {['Next.js 15', 'Supabase', 'Tailwind CSS', 'TypeScript', 'Resend', 'Vercel'].map(tech => (
              <span key={tech} className="px-4 py-2 bg-forest-800 text-forest-200 rounded-full text-sm font-medium">
                {tech}
              </span>
            ))}
          </div>
          <div className="flex gap-3 justify-center">
            <a
              href="https://github.com/Shubham2025-ai/volunteerbridge"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              <Github className="w-4 h-4" />
              View on GitHub
            </a>
            <Link href="/search" className="btn-amber">
              Try the App <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}