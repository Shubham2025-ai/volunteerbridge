'use client'
import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import OpportunityCard from '@/components/ui/OpportunityCard'
import { createClient } from '@/lib/supabase/client'
import { CATEGORY_LABELS } from '@/types'
import type { Profile, Opportunity, EmailAlert, WorkCategory, CompensationType } from '@/types'
import { User, Bookmark, Bell, LogOut, Save, Plus, Trash2, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

type Tab = 'profile' | 'bookmarks' | 'alerts'

export default function ProfilePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [tab, setTab] = useState<Tab>((searchParams.get('tab') as Tab) || 'profile')
  const [profile, setProfile] = useState<Profile | null>(null)
  const [bookmarks, setBookmarks] = useState<Opportunity[]>([])
  const [alerts, setAlerts] = useState<EmailAlert[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  // Profile form state
  const [fullName, setFullName] = useState('')
  const [city, setCity] = useState('')
  const [bio, setBio] = useState('')
  const [skills, setSkills] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  // Alert form
  const [alertCity, setAlertCity] = useState('')
  const [alertCategory, setAlertCategory] = useState<WorkCategory | ''>('')
  const [alertComp, setAlertComp] = useState<CompensationType | ''>('')
  const [addingAlert, setAddingAlert] = useState(false)

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth/login'); return }

      const [profileRes, bookmarksRes, alertsRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('bookmarks').select('*, opportunities(*, organizations(name, slug, status))').eq('user_id', user.id).order('created_at', { ascending: false }),
        supabase.from('email_alerts').select('*').eq('user_id', user.id),
      ])

      if (profileRes.data) {
        setProfile(profileRes.data)
        setFullName(profileRes.data.full_name || '')
        setCity(profileRes.data.city || '')
        setBio(profileRes.data.bio || '')
        setSkills((profileRes.data.skills || []).join(', '))
      }
      if (bookmarksRes.data) {
        setBookmarks(bookmarksRes.data.map((b: any) => b.opportunities).filter(Boolean))
      }
      if (alertsRes.data) setAlerts(alertsRes.data)
      setLoading(false)
    }
    load()
  }, [])

  const handleSaveProfile = async () => {
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    await supabase.from('profiles').update({
      full_name: fullName,
      city,
      bio,
      skills: skills.split(',').map(s => s.trim()).filter(Boolean),
    }).eq('id', user.id)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleAddAlert = async () => {
    setAddingAlert(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase.from('email_alerts').insert({
      user_id: user.id,
      email: profile?.email || '',
      city: alertCity || null,
      category: alertCategory || null,
      compensation_type: alertComp || null,
    }).select().single()
    if (data) setAlerts(prev => [...prev, data])
    setAlertCity('')
    setAlertCategory('')
    setAlertComp('')
    setAddingAlert(false)
  }

  const handleDeleteAlert = async (id: string) => {
    await supabase.from('email_alerts').delete().eq('id', id)
    setAlerts(prev => prev.filter(a => a.id !== id))
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-forest-500 animate-spin" />
      </div>
    )
  }

  const TABS: { key: Tab; label: string; icon: React.ElementType; count?: number }[] = [
    { key: 'profile', label: 'My Profile', icon: User },
    { key: 'bookmarks', label: 'Saved', icon: Bookmark, count: bookmarks.length },
    { key: 'alerts', label: 'Email Alerts', icon: Bell, count: alerts.length },
  ]

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-forest-700 rounded-2xl flex items-center justify-center text-amber-300 font-display font-bold text-xl">
              {fullName ? fullName.charAt(0).toUpperCase() : <User className="w-6 h-6" />}
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-forest-900">{fullName || 'Your Profile'}</h1>
              <p className="text-sm text-forest-500">{profile?.email}</p>
            </div>
          </div>
          <button onClick={handleSignOut} className="btn-secondary text-xs py-2">
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>

        {/* Tab nav */}
        <div className="flex gap-1 bg-forest-50 rounded-xl p-1 mb-8 w-fit">
          {TABS.map(({ key, label, icon: Icon, count }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
                tab === key
                  ? 'bg-white text-forest-900 shadow-sm'
                  : 'text-forest-500 hover:text-forest-800'
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
              {count !== undefined && count > 0 && (
                <span className="bg-forest-100 text-forest-700 text-xs px-1.5 py-0.5 rounded-full font-semibold">
                  {count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Profile tab */}
        {tab === 'profile' && (
          <div className="bg-white rounded-2xl border border-forest-100 p-6 max-w-lg space-y-5">
            <div>
              <label className="label">Full Name</label>
              <input value={fullName} onChange={e => setFullName(e.target.value)} className="input" placeholder="Your full name" />
            </div>
            <div>
              <label className="label">City</label>
              <input value={city} onChange={e => setCity(e.target.value)} className="input" placeholder="Pune" />
            </div>
            <div>
              <label className="label">Bio</label>
              <textarea value={bio} onChange={e => setBio(e.target.value)} className="input h-24 resize-none" placeholder="Tell organizations a bit about yourself..." />
            </div>
            <div>
              <label className="label">Skills <span className="text-forest-400 font-normal">(comma separated)</span></label>
              <input value={skills} onChange={e => setSkills(e.target.value)} className="input" placeholder="Teaching, Coding, Design" />
            </div>
            <button onClick={handleSaveProfile} disabled={saving} className="btn-primary">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : saved ? '✓ Saved!' : <><Save className="w-4 h-4" /> Save Profile</>}
            </button>
          </div>
        )}

        {/* Bookmarks tab */}
        {tab === 'bookmarks' && (
          <div>
            {bookmarks.length === 0 ? (
              <div className="text-center py-16">
                <Bookmark className="w-12 h-12 text-forest-200 mx-auto mb-4" />
                <h3 className="font-display font-semibold text-forest-900 mb-2">No saved opportunities yet</h3>
                <p className="text-sm text-forest-500 mb-6">Heart any listing to save it here for later.</p>
                <a href="/search" className="btn-primary">Browse opportunities</a>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-5">
                {bookmarks.map(opp => (
                  <OpportunityCard key={opp.id} opportunity={opp} isBookmarked={true}
                    onBookmarkToggle={(id) => setBookmarks(prev => prev.filter(o => o.id !== id))}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Alerts tab */}
        {tab === 'alerts' && (
          <div className="space-y-6 max-w-lg">
            <div className="bg-white rounded-2xl border border-forest-100 p-6 space-y-4">
              <h2 className="font-display font-semibold text-forest-900">Create a new alert</h2>
              <p className="text-xs text-forest-500">Get emailed when new opportunities matching your criteria are posted.</p>

              <div>
                <label className="label">City</label>
                <input value={alertCity} onChange={e => setAlertCity(e.target.value)} className="input" placeholder="e.g. Pune" />
              </div>
              <div>
                <label className="label">Category</label>
                <select value={alertCategory} onChange={e => setAlertCategory(e.target.value as WorkCategory)} className="input appearance-none cursor-pointer">
                  <option value="">Any Category</option>
                  {(Object.entries(CATEGORY_LABELS) as [WorkCategory, string][]).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Compensation</label>
                <select value={alertComp} onChange={e => setAlertComp(e.target.value as CompensationType)} className="input appearance-none cursor-pointer">
                  <option value="">Any</option>
                  <option value="unpaid">Volunteer</option>
                  <option value="stipend">Stipend</option>
                  <option value="paid_hourly">Paid Hourly</option>
                </select>
              </div>
              <button onClick={handleAddAlert} disabled={addingAlert} className="btn-primary">
                {addingAlert ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Plus className="w-4 h-4" /> Create Alert</>}
              </button>
            </div>

            {/* Existing alerts */}
            {alerts.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-semibold text-forest-800 text-sm">Active alerts</h3>
                {alerts.map(alert => (
                  <div key={alert.id} className="bg-white rounded-xl border border-forest-100 px-4 py-3 flex items-center justify-between">
                    <div className="text-sm text-forest-700">
                      {[
                        alert.city,
                        alert.category && CATEGORY_LABELS[alert.category],
                        alert.compensation_type === 'unpaid' ? 'Volunteer' : alert.compensation_type,
                      ].filter(Boolean).join(' · ') || 'All opportunities'}
                    </div>
                    <button onClick={() => handleDeleteAlert(alert.id)} className="p-1.5 rounded-lg text-forest-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      <Footer />
    </div>
  )
}
