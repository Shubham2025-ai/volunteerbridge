import Link from 'next/link'
import { Heart, ArrowLeft, Search } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-forest-950 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 justify-center mb-12">
          <span className="w-9 h-9 bg-forest-700 rounded-xl flex items-center justify-center">
            <Heart className="w-5 h-5 text-amber-400 fill-amber-400" />
          </span>
          <span className="font-display font-bold text-2xl text-cream-50">VolunteerBridge</span>
        </Link>

        {/* 404 */}
        <div className="font-display text-[120px] font-black text-forest-800 leading-none mb-4">
          404
        </div>

        <h1 className="font-display text-2xl font-bold text-cream-50 mb-3">
          Page not found
        </h1>
        <p className="text-forest-400 mb-10 leading-relaxed">
          The page you're looking for doesn't exist or may have been moved.
        </p>

        <div className="flex gap-3 justify-center">
          <Link href="/" className="btn-secondary">
            <ArrowLeft className="w-4 h-4" />
            Go Home
          </Link>
          <Link href="/search" className="btn-amber">
            <Search className="w-4 h-4" />
            Browse Opportunities
          </Link>
        </div>
      </div>
    </div>
  )
}