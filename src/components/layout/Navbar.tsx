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
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authUser.id)
          .single()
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

  return (
    <nav className={cn(
      'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
      scrolled
        ? 'bg-cream-50/95 backdrop-blur-md border-b border-forest-100 shadow-sm'
        : 'bg-transparent'
    )}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 group">
            <span className="w-8 h-8 bg-forest-700 rounded-lg flex items-center justify-center group-hover:bg-forest-800 transition-colors">
              <Heart className="w-4 h-4 text-amber-400 fill-amber-400" />
            </span>
            <span className="font-display font-bold text-xl text-forest-900">
              Volunteer<span className="text-forest-600">Bridge</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'text-sm font-medium animated-underline transition-colors',
                  pathname === link.href
                    ? 'text-forest-900'
                    : 'text-forest-600 hover:text-forest-900'
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <Link href="/org/dashboard" title="Org Dashboard" className="p-2 rounded-lg hover:bg-forest-100 transition-colors">
                  <LayoutDashboard className="w-4 h-4 text-forest-600" />
                </Link>
                <Link href="/profile?tab=bookmarks" title="Bookmarks" className="p-2 rounded-lg hover:bg-forest-100 transition-colors">
                  <Heart className="w-4 h-4 text-forest-600" />
                </Link>
                <Link href="/profile?tab=alerts" title="Alerts" className="p-2 rounded-lg hover:bg-forest-100 transition-colors">
                  <Bell className="w-4 h-4 text-forest-600" />
                </Link>
                <Link href="/profile" className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-forest-100 transition-colors">
                  <div className="w-6 h-6 bg-forest-200 rounded-full flex items-center justify-center">
                    <User className="w-3 h-3 text-forest-600" />
                  </div>
                  <span className="text-sm font-medium text-forest-800">
                    {user.full_name?.split(' ')[0] || 'Profile'}
                  </span>
                </Link>
              </>
            ) : (
              <>
                <Link href="/auth/login" className="btn-secondary py-2 px-4 text-xs">Sign In</Link>
                <Link href="/auth/signup" className="btn-primary py-2 px-4 text-xs">
                  <PlusCircle className="w-3.5 h-3.5" />
                  Get Started
                </Link>
              </>
            )}
          </div>

          <button
            className="md:hidden p-2 rounded-lg hover:bg-forest-100 transition-colors"
            onClick={() => setOpen(!open)}
          >
            {open ? <X className="w-5 h-5 text-forest-700" /> : <Menu className="w-5 h-5 text-forest-700" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden bg-cream-50 border-b border-forest-100 px-4 py-4 flex flex-col gap-3 animate-fade-in">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="text-sm font-medium text-forest-700 hover:text-forest-900 py-2 border-b border-forest-50"
            >
              {link.label}
            </Link>
          ))}
          {user ? (
            <div className="flex gap-2 pt-2">
              <Link href="/org/dashboard" className="btn-secondary flex-1 justify-center text-xs" onClick={() => setOpen(false)}>
                <LayoutDashboard className="w-3.5 h-3.5" /> Dashboard
              </Link>
              <Link href="/profile" className="btn-primary flex-1 justify-center text-xs" onClick={() => setOpen(false)}>
                <User className="w-3.5 h-3.5" /> Profile
              </Link>
            </div>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link href="/auth/login" className="btn-secondary flex-1 justify-center text-xs" onClick={() => setOpen(false)}>Sign In</Link>
              <Link href="/auth/signup" className="btn-primary flex-1 justify-center text-xs" onClick={() => setOpen(false)}>Get Started</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  )
}