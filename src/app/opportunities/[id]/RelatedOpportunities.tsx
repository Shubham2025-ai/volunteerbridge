import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { MapPin, ArrowRight } from 'lucide-react'
import { CATEGORY_LABELS, CATEGORY_COLORS } from '@/types'
import { formatCompensation } from '@/lib/utils'
import { cn } from '@/lib/utils'
import type { Opportunity } from '@/types'

interface Props {
  currentId: string
  category: string
  city: string
}

export default async function RelatedOpportunities({ currentId, category, city }: Props) {
  const supabase = await createClient()

  const { data: related } = await supabase
    .from('opportunities')
    .select('*, organizations(name, slug, status)')
    .eq('status', 'active')
    .eq('category', category)
    .neq('id', currentId)
    .limit(3)

  if (!related || related.length === 0) return null

  return (
    <div className="bg-white rounded-2xl border border-forest-100 p-7">
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-display text-xl font-semibold text-forest-900">
          More like this
        </h2>
        <Link
          href={`/search?category=${category}`}
          className="text-sm font-medium text-forest-600 hover:text-forest-900 flex items-center gap-1 transition-colors"
        >
          See all <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="space-y-4">
        {(related as Opportunity[]).map(opp => (
          <Link key={opp.id} href={`/opportunities/${opp.id}`}>
            <div className="group p-4 rounded-xl border border-forest-50 hover:border-forest-200 hover:bg-forest-50 transition-all cursor-pointer">
              <div className="flex flex-wrap gap-2 mb-2">
                <span className={cn('badge text-xs', CATEGORY_COLORS[opp.category])}>
                  {CATEGORY_LABELS[opp.category]}
                </span>
                <span className={cn(
                  'badge text-xs',
                  opp.compensation_type === 'unpaid' ? 'bg-forest-100 text-forest-700' : 'bg-amber-100 text-amber-800'
                )}>
                  {formatCompensation(opp.compensation_type, opp.compensation_amount)}
                </span>
              </div>
              <h3 className="font-semibold text-forest-900 text-sm group-hover:text-forest-700 transition-colors mb-1 line-clamp-1">
                {opp.title}
              </h3>
              <div className="flex items-center gap-3 text-xs text-forest-400">
                <span>{(opp as any).organizations?.name}</span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />{opp.city}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}