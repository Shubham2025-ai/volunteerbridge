'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'
import { Menu, X, Heart, Bell, User, PlusCircle, LayoutDashboard } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import type { Profile } from '@/types'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [user, setUser] = useState<Profile | null>(null)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user: authUser } } = await supabase.auth.getUser()
      if (authUser) {
        const { data } = await supabase.from('profiles').select('*').eq('id', authUser.id).single()
        setUser(data)
      }
    }
    getUser()
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      if (!session) setUser(null)
      else getUser()
    })
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navLinks = [
    { href: '/search', label: 'Find Opportunities' },
    { href: '/org', label: 'Organizations' },
    { href: '/post', label: 'Post a Role' },
    { href: '/about', label: 'About' },
  ]

  const isHomepage = pathname === '/'

  return (
    <nav className={cn(
      'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
      isHomepage && !scrolled
        ? 'bg-forest-950/80 backdrop-blur-md border-b border-forest-800'
        : 'bg-white border-b border-forest-100 shadow-sm'
    )}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <span className="w-8 h-8 bg-forest-700 rounded-lg flex items-center justify-center group-hover:bg-forest-600 transition-colors">
              <Heart className="w-4 h-4 text-amber-400 fill-amber-400" />
            </span>
            <span className={cn(
              'font-display font-bold text-xl transition-colors',
              isHomepage && !scrolled ? 'text-cream-50' : 'text-forest-900'
            )}>
              Volunteer<span className={isHomepage && !scrolled ? 'text-amber-400' : 'text-forest-600'}>Bridge</span>
            </span>
          </Link>

          {/* Nav links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'text-sm font-medium px-3 py-2 rounded-lg transition-all',
                  pathname === link.href
                    ? isHomepage && !scrolled
                      ? 'bg-forest-700 text-cream-50'
                      : 'bg-forest-100 text-forest-900'
                    : isHomepage && !scrolled
                      ? 'text-forest-200 hover:text-cream-50 hover:bg-forest-800'
                      : 'text-forest-600 hover:text-forest-900 hover:bg-forest-50'
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <>
                <Link href="/org/dashboard" title="Org Dashboard"
                  className={cn('p-2 rounded-lg transition-colors',
                    isHomepage && !scrolled ? 'hover:bg-forest-800 text-forest-300 hover:text-cream-50' : 'hover:bg-forest-100 text-forest-600'
                  )}>
                  <LayoutDashboard className="w-4 h-4" />
                </Link>
                <Link href="/profile?tab=bookmarks" title="Saved"
                  className={cn('p-2 rounded-lg transition-colors',
                    isHomepage && !scrolled ? 'hover:bg-forest-800 text-forest-300 hover:text-cream-50' : 'hover:bg-forest-100 text-forest-600'
                  )}>
                  <Heart className="w-4 h-4" />
                </Link>
                <Link href="/profile?tab=alerts" title="Alerts"
                  className={cn('p-2 rounded-lg transition-colors',
                    isHomepage && !scrolled ? 'hover:bg-forest-800 text-forest-300 hover:text-cream-50' : 'hover:bg-forest-100 text-forest-600'
                  )}>
                  <Bell className="w-4 h-4" />
                </Link>
                <Link href="/profile"
                  className={cn('flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors',
                    isHomepage && !scrolled ? 'hover:bg-forest-800 text-cream-50' : 'hover:bg-forest-100 text-forest-800'
                  )}>
                  <div className={cn('w-6 h-6 rounded-full flex items-center justify-center',
                    isHomepage && !scrolled ? 'bg-forest-600' : 'bg-forest-200'
                  )}>
                    <User className="w-3 h-3" />
                  </div>
                  <span className="text-sm font-medium">
                    {user.full_name?.split(' ')[0] || 'Profile'}
                  </span>
                </Link>
              </>
            ) : (
              <>
                <Link href="/auth/login"
                  className={cn('py-2 px-4 text-sm font-medium rounded-lg border transition-all',
                    isHomepage && !scrolled
                      ? 'border-forest-600 text-forest-200 hover:bg-forest-800 hover:text-cream-50'
                      : 'border-forest-200 text-forest-700 hover:bg-forest-50'
                  )}>
                  Sign In
                </Link>
                <Link href="/auth/signup"
                  className="btn-primary py-2 px-4 text-sm">
                  <PlusCircle className="w-3.5 h-3.5" />
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className={cn('md:hidden p-2 rounded-lg transition-colors',
              isHomepage && !scrolled ? 'hover:bg-forest-800 text-forest-200' : 'hover:bg-forest-100 text-forest-700'
            )}
            onClick={() => setOpen(!open)}
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-white border-b border-forest-100 px-4 py-4 flex flex-col gap-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={cn(
                'text-sm font-medium py-2.5 px-3 rounded-lg transition-colors',
                pathname === link.href
                  ? 'bg-forest-100 text-forest-900'
                  : 'text-forest-700 hover:text-forest-900 hover:bg-forest-50'
              )}
            >
              {link.label}
            </Link>
          ))}
          {user ? (
            <div className="flex gap-2 pt-2 border-t border-forest-100 mt-1">
              <Link href="/org/dashboard" className="btn-secondary flex-1 justify-center text-xs" onClick={() => setOpen(false)}>
                <LayoutDashboard className="w-3.5 h-3.5" /> Dashboard
              </Link>
              <Link href="/profile" className="btn-primary flex-1 justify-center text-xs" onClick={() => setOpen(false)}>
                <User className="w-3.5 h-3.5" /> Profile
              </Link>
            </div>
          ) : (
            <div className="flex gap-2 pt-2 border-t border-forest-100 mt-1">
              <Link href="/auth/login" className="btn-secondary flex-1 justify-center text-sm" onClick={() => setOpen(false)}>Sign In</Link>
              <Link href="/auth/signup" className="btn-primary flex-1 justify-center text-sm" onClick={() => setOpen(false)}>Get Started</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  )
}