export type CompensationType = 'unpaid' | 'stipend' | 'paid_hourly' | 'paid_fixed'
export type CommitmentType = 'one_time' | 'weekly' | 'flexible' | 'full_time'
export type WorkCategory =
  | 'education' | 'environment' | 'health' | 'youth' | 'elderly'
  | 'animals' | 'arts' | 'food' | 'housing' | 'legal'
  | 'technology' | 'sports' | 'disaster_relief' | 'advocacy' | 'other'
export type OrgStatus = 'pending' | 'verified' | 'suspended'
export type ListingStatus = 'draft' | 'active' | 'closed' | 'expired'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  city: string | null
  bio: string | null
  skills: string[] | null
  is_org_admin: boolean
  created_at: string
  updated_at: string
}

export interface Organization {
  id: string
  admin_id: string | null
  name: string
  slug: string
  description: string | null
  mission: string | null
  logo_url: string | null
  website: string | null
  city: string
  address: string | null
  category: WorkCategory | null
  status: OrgStatus
  volunteer_count: number
  verified_at: string | null
  created_at: string
  updated_at: string
}

export interface Opportunity {
  id: string
  org_id: string
  title: string
  description: string
  category: WorkCategory
  city: string
  compensation_type: CompensationType
  compensation_amount: number | null
  compensation_currency: string
  commitment: CommitmentType
  commitment_hours_per_week: number | null
  positions_available: number
  positions_filled: number
  skills_required: string[] | null
  start_date: string | null
  end_date: string | null
  application_url: string | null
  status: ListingStatus
  created_at: string
  updated_at: string
  // Joined
  organizations?: Organization
}

export interface Bookmark {
  id: string
  user_id: string
  opportunity_id: string
  created_at: string
  opportunities?: Opportunity
}

export interface EmailAlert {
  id: string
  user_id: string | null
  email: string
  city: string | null
  category: WorkCategory | null
  compensation_type: CompensationType | null
  is_active: boolean
  last_sent_at: string | null
  created_at: string
}

export interface ExpressionOfInterest {
  id: string
  opportunity_id: string
  user_id: string | null
  name: string
  email: string
  message: string | null
  created_at: string
}

// Supabase Database type map
export interface Database {
  public: {
    Tables: {
      profiles: { Row: Profile; Insert: Partial<Profile>; Update: Partial<Profile> }
      organizations: { Row: Organization; Insert: Partial<Organization>; Update: Partial<Organization> }
      opportunities: { Row: Opportunity; Insert: Partial<Opportunity>; Update: Partial<Opportunity> }
      bookmarks: { Row: Bookmark; Insert: Partial<Bookmark>; Update: Partial<Bookmark> }
      email_alerts: { Row: EmailAlert; Insert: Partial<EmailAlert>; Update: Partial<EmailAlert> }
      expressions_of_interest: { Row: ExpressionOfInterest; Insert: Partial<ExpressionOfInterest>; Update: Partial<ExpressionOfInterest> }
    }
  }
}

// UI helpers
export const CATEGORY_LABELS: Record<WorkCategory, string> = {
  education: 'Education', environment: 'Environment', health: 'Health & Medical',
  youth: 'Youth', elderly: 'Elderly Care', animals: 'Animals', arts: 'Arts & Culture',
  food: 'Food & Hunger', housing: 'Housing', legal: 'Legal Aid',
  technology: 'Technology', sports: 'Sports & Recreation', disaster_relief: 'Disaster Relief',
  advocacy: 'Advocacy', other: 'Other',
}

export const CATEGORY_COLORS: Record<WorkCategory, string> = {
  education: 'bg-blue-100 text-blue-800', environment: 'bg-green-100 text-green-800',
  health: 'bg-red-100 text-red-800', youth: 'bg-purple-100 text-purple-800',
  elderly: 'bg-orange-100 text-orange-800', animals: 'bg-yellow-100 text-yellow-800',
  arts: 'bg-pink-100 text-pink-800', food: 'bg-amber-100 text-amber-800',
  housing: 'bg-teal-100 text-teal-800', legal: 'bg-indigo-100 text-indigo-800',
  technology: 'bg-cyan-100 text-cyan-800', sports: 'bg-lime-100 text-lime-800',
  disaster_relief: 'bg-rose-100 text-rose-800', advocacy: 'bg-violet-100 text-violet-800',
  other: 'bg-gray-100 text-gray-800',
}

export const COMPENSATION_LABELS: Record<CompensationType, string> = {
  unpaid: 'Volunteer (Unpaid)',
  stipend: 'Stipend',
  paid_hourly: 'Paid Hourly',
  paid_fixed: 'Fixed Pay',
}

export const COMMITMENT_LABELS: Record<CommitmentType, string> = {
  one_time: 'One-time', weekly: 'Weekly', flexible: 'Flexible', full_time: 'Full-time',
}
