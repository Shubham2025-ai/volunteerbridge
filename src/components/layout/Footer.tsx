import Link from 'next/link'
import { Heart, Github, Twitter } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-forest-950 text-cream-200 py-16 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <span className="w-8 h-8 bg-forest-700 rounded-lg flex items-center justify-center">
                <Heart className="w-4 h-4 text-amber-400 fill-amber-400" />
              </span>
              <span className="font-display font-bold text-xl text-cream-50">
                VolunteerBridge
              </span>
            </div>
            <p className="text-sm text-forest-300 leading-relaxed max-w-xs">
              Connecting people with meaningful local volunteer and community work. 
              Making impact accessible, one opportunity at a time.
            </p>
            <div className="flex gap-3 mt-5">
              <a href="https://github.com" className="p-2 rounded-lg bg-forest-800 hover:bg-forest-700 transition-colors">
                <Github className="w-4 h-4 text-forest-300" />
              </a>
              <a href="https://twitter.com" className="p-2 rounded-lg bg-forest-800 hover:bg-forest-700 transition-colors">
                <Twitter className="w-4 h-4 text-forest-300" />
              </a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-display font-semibold text-cream-100 mb-4">Explore</h4>
            <ul className="space-y-2.5">
              {[
                { href: '/search', label: 'Find Opportunities' },
                { href: '/org', label: 'Organizations' },
                { href: '/search?type=paid_hourly', label: 'Paid Work' },
                { href: '/search?type=unpaid', label: 'Volunteer Roles' },
              ].map(l => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-forest-400 hover:text-cream-100 transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-cream-100 mb-4">Organizations</h4>
            <ul className="space-y-2.5">
              {[
                { href: '/post', label: 'Post a Role' },
                { href: '/auth/signup?org=true', label: 'Register Org' },
                { href: '/org/dashboard', label: 'Org Dashboard' },
              ].map(l => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-forest-400 hover:text-cream-100 transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-forest-800 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-xs text-forest-500">
            © {new Date().getFullYear()} VolunteerBridge. Built with ❤️ for Next Byte Hacks 2026.
          </p>
          <p className="text-xs text-forest-500">
            Made with Next.js, Supabase & Tailwind CSS
          </p>
        </div>
      </div>
    </footer>
  )
}
