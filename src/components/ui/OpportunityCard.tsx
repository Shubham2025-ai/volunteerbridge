'use client'
import Link from 'next/link'
import { Heart, MapPin, Clock, Users, ExternalLink } from 'lucide-react'
import { cn, formatCompensation, timeAgo } from '@/lib/utils'
import { CATEGORY_LABELS, CATEGORY_COLORS, COMMITMENT_LABELS } from '@/types'
import type { Opportunity } from '@/types'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

interface OpportunityCardProps {
  opportunity: Opportunity
  isBookmarked?: boolean
  onBookmarkToggle?: (id: string, bookmarked: boolean) => void
  className?: string
}

export default function OpportunityCard({
  opportunity: opp,
  isBookmarked = false,
  onBookmarkToggle,
  className,
}: OpportunityCardProps) {
  const [bookmarked, setBookmarked] = useState(isBookmarked)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const spotsLeft = opp.positions_available - opp.positions_filled

  const handleBookmark = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { window.location.href = '/auth/login'; return }

    if (bookmarked) {
      await supabase.from('bookmarks').delete()
        .eq('user_id', user.id).eq('opportunity_id', opp.id)
      setBookmarked(false)
      onBookmarkToggle?.(opp.id, false)
    } else {
      await supabase.from('bookmarks').insert({ user_id: user.id, opportunity_id: opp.id })
      setBookmarked(true)
      onBookmarkToggle?.(opp.id, true)
    }
    setLoading(false)
  }

  return (
    <Link href={`/opportunities/${opp.id}`}>
      <article className={cn('card p-5 cursor-pointer group', className)}>
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className={cn('badge', CATEGORY_COLORS[opp.category])}>
                {CATEGORY_LABELS[opp.category]}
              </span>
              <span className={cn(
                'badge',
                opp.compensation_type === 'unpaid'
                  ? 'bg-forest-100 text-forest-700'
                  : 'bg-amber-100 text-amber-800'
              )}>
                {formatCompensation(opp.compensation_type, opp.compensation_amount, opp.compensation_currency)}
              </span>
            </div>
            <h3 className="font-display font-semibold text-lg text-forest-900 group-hover:text-forest-700 transition-colors leading-tight line-clamp-2">
              {opp.title}
            </h3>
            {opp.organizations && (
              <p className="text-sm text-forest-500 mt-0.5 flex items-center gap-1">
                {opp.organizations.name}
                {opp.organizations.status === 'verified' && (
                  <span className="w-3.5 h-3.5 bg-forest-500 rounded-full flex items-center justify-center text-white text-[8px] font-bold">✓</span>
                )}
              </p>
            )}
          </div>

          {/* Bookmark */}
          <button
            onClick={handleBookmark}
            disabled={loading}
            className={cn(
              'p-2 rounded-lg transition-all shrink-0',
              bookmarked
                ? 'text-red-500 bg-red-50 hover:bg-red-100'
                : 'text-forest-300 hover:text-red-400 hover:bg-red-50'
            )}
          >
            <Heart className={cn('w-4 h-4', bookmarked && 'fill-red-500')} />
          </button>
        </div>

        {/* Description */}
        <p className="text-sm text-forest-600 line-clamp-2 mb-4 leading-relaxed">
          {opp.description}
        </p>

        {/* Meta */}
        <div className="flex flex-wrap gap-3 text-xs text-forest-500">
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            {opp.city}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {COMMITMENT_LABELS[opp.commitment]}
            {opp.commitment_hours_per_week && ` · ${opp.commitment_hours_per_week}h/wk`}
          </span>
          {spotsLeft > 0 && (
            <span className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5" />
              {spotsLeft} spot{spotsLeft !== 1 ? 's' : ''} left
            </span>
          )}
        </div>

        {/* Footer */}
        <div className="mt-4 pt-3 border-t border-forest-50 flex items-center justify-between">
          <span className="text-xs text-forest-400">{timeAgo(opp.created_at)}</span>
          <span className="text-xs font-semibold text-forest-600 group-hover:text-forest-900 flex items-center gap-1 transition-colors">
            View Details <ExternalLink className="w-3 h-3" />
          </span>
        </div>
      </article>
    </Link>
  )
}
