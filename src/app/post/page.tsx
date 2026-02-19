'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { createClient } from '@/lib/supabase/client'
import { CATEGORY_LABELS, COMMITMENT_LABELS, CATEGORY_COLORS } from '@/types'
import type { WorkCategory, CompensationType, CommitmentType } from '@/types'
import { slugify, formatCompensation } from '@/lib/utils'
import { Building2, Loader2, CheckCircle2, Eye, ArrowLeft, MapPin, Clock, Users } from 'lucide-react'
import { cn } from '@/lib/utils'

type Step = 'org' | 'listing' | 'preview' | 'done'

export default function PostPage() {
  const router = useRouter()
  const supabase = createClient()
  const [step, setStep] = useState<Step>('org')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [existingOrg, setExistingOrg] = useState<any>(null)

  const [orgName, setOrgName] = useState('')
  const [orgCity, setOrgCity] = useState('')
  const [orgDesc, setOrgDesc] = useState('')
  const [orgWebsite, setOrgWebsite] = useState('')

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<WorkCategory>('education')
  const [city, setCity] = useState('')
  const [compType, setCompType] = useState<CompensationType>('unpaid')
  const [compAmount, setCompAmount] = useState('')
  const [commitment, setCommitment] = useState<CommitmentType>('weekly')
  const [hoursPerWeek, setHoursPerWeek] = useState('')
  const [positions, setPositions] = useState('1')
  const [applicationUrl, setApplicationUrl] = useState('')
  const [skills, setSkills] = useState('')

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth/login?next=/post'); return }
      const { data: org } = await supabase
        .from('organizations')
        .select('*')
        .eq('admin_id', user.id)
        .single()
      if (org) { setExistingOrg(org); setStep('listing') }
    }
    checkUser()
  }, [])

  const handleOrgSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/auth/login'); return }
    const slug = slugify(orgName) + '-' + Math.random().toString(36).slice(2, 6)
    const { data, error: err } = await supabase.from('organizations').insert({
      admin_id: user.id, name: orgName, slug, city: orgCity,
      description: orgDesc, website: orgWebsite || null,
    }).select().single()
    if (err) { setError(err.message) }
    else { setExistingOrg(data); setStep('listing') }
    setLoading(false)
  }

  const handleListingNext = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !description) { setError('Please fill in all required fields.'); return }
    setError('')
    setStep('preview')
  }

  const handlePublish = async () => {
    setLoading(true)
    setError('')
    const { error: err } = await supabase.from('opportunities').insert({
      org_id: existingOrg.id, title, description, category,
      city: city || existingOrg.city, compensation_type: compType,
      compensation_amount: compAmount ? parseFloat(compAmount) : null,
      commitment, commitment_hours_per_week: hoursPerWeek ? parseInt(hoursPerWeek) : null,
      positions_available: parseInt(positions),
      skills_required: skills ? skills.split(',').map((s: string) => s.trim()).filter(Boolean) : null,
      application_url: applicationUrl || null, status: 'active',
    })
    if (err) { setError(err.message); setStep('listing') }
    else { setStep('done') }
    setLoading(false)
  }

  const STEPS = [
    { key: 'org', label: 'Organization' },
    { key: 'listing', label: 'Role Details' },
    { key: 'preview', label: 'Preview' },
  ]

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-20 max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

        {step !== 'done' && (
          <div className="flex items-center gap-3 mb-10">
            {STEPS.map((s, i) => (
              <div key={s.key} className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  step === s.key ? 'bg-forest-700 text-cream-50'
                  : (step === 'preview' && s.key !== 'preview') || (step === 'listing' && s.key === 'org')
                    ? 'bg-forest-500 text-cream-50' : 'bg-forest-100 text-forest-400'
                }`}>
                  {(step === 'preview' && s.key !== 'preview') || (step === 'listing' && s.key === 'org') ? '✓' : i + 1}
                </div>
                <span className={`text-sm font-medium ${step === s.key ? 'text-forest-900' : 'text-forest-400'}`}>{s.label}</span>
                {i < STEPS.length - 1 && <div className="w-8 h-0.5 bg-forest-200" />}
              </div>
            ))}
          </div>
        )}

        {step === 'done' && (
          <div className="text-center py-10">
            <div className="w-20 h-20 bg-forest-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-forest-600" />
            </div>
            <h2 className="font-display text-3xl font-bold text-forest-900 mb-3">Listing published! 🎉</h2>
            <p className="text-forest-600 mb-8">Your opportunity is now live and visible to seekers in your city.</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => { setTitle(''); setDescription(''); setStep('listing') }} className="btn-secondary">Post another role</button>
              <button onClick={() => router.push('/org/dashboard')} className="btn-primary">View dashboard</button>
            </div>
          </div>
        )}

        {step === 'org' && (
          <form onSubmit={handleOrgSubmit} className="space-y-6">
            <div>
              <h1 className="font-display text-3xl font-bold text-forest-900 mb-1">Register your organization</h1>
              <p className="text-sm text-forest-500">A few details before you can post roles.</p>
            </div>
            <div className="bg-white rounded-2xl border border-forest-100 p-6 space-y-4">
              <div>
                <label className="label">Organization Name *</label>
                <input value={orgName} onChange={e => setOrgName(e.target.value)} className="input" placeholder="Teach For India" required />
              </div>
              <div>
                <label className="label">City *</label>
                <input value={orgCity} onChange={e => setOrgCity(e.target.value)} className="input" placeholder="Pune" required />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea value={orgDesc} onChange={e => setOrgDesc(e.target.value)} className="input h-24 resize-none" placeholder="Briefly describe your organization..." />
              </div>
              <div>
                <label className="label">Website</label>
                <input type="url" value={orgWebsite} onChange={e => setOrgWebsite(e.target.value)} className="input" placeholder="https://yourorg.in" />
              </div>
            </div>
            {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-4 py-2">{error}</p>}
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Building2 className="w-4 h-4" /> Continue</>}
            </button>
          </form>
        )}

        {step === 'listing' && existingOrg && (
          <form onSubmit={handleListingNext} className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-6 h-6 bg-forest-100 rounded flex items-center justify-center">
                  <Building2 className="w-3.5 h-3.5 text-forest-600" />
                </div>
                <span className="text-sm font-medium text-forest-600">Posting as {existingOrg.name}</span>
              </div>
              <h1 className="font-display text-3xl font-bold text-forest-900">Role details</h1>
            </div>
            <div className="bg-white rounded-2xl border border-forest-100 p-6 space-y-5">
              <div>
                <label className="label">Role Title *</label>
                <input value={title} onChange={e => setTitle(e.target.value)} className="input" placeholder="Community Math Tutor" required />
              </div>
              <div>
                <label className="label">Description *</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)} className="input h-32 resize-none" placeholder="Describe the role, responsibilities, and impact..." required />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Category *</label>
                  <select value={category} onChange={e => setCategory(e.target.value as WorkCategory)} className="input appearance-none cursor-pointer">
                    {(Object.entries(CATEGORY_LABELS) as [WorkCategory, string][]).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">City *</label>
                  <input value={city} onChange={e => setCity(e.target.value)} className="input" placeholder={existingOrg.city} />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Compensation *</label>
                  <select value={compType} onChange={e => setCompType(e.target.value as CompensationType)} className="input appearance-none cursor-pointer">
                    <option value="unpaid">Volunteer (Unpaid)</option>
                    <option value="stipend">Stipend</option>
                    <option value="paid_hourly">Paid Hourly</option>
                    <option value="paid_fixed">Fixed Pay</option>
                  </select>
                </div>
                {compType !== 'unpaid' && (
                  <div>
                    <label className="label">Amount (₹) *</label>
                    <input type="number" value={compAmount} onChange={e => setCompAmount(e.target.value)} className="input" placeholder="Amount" required />
                  </div>
                )}
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Commitment *</label>
                  <select value={commitment} onChange={e => setCommitment(e.target.value as CommitmentType)} className="input appearance-none cursor-pointer">
                    <option value="one_time">One-time</option>
                    <option value="weekly">Weekly recurring</option>
                    <option value="flexible">Flexible</option>
                    <option value="full_time">Full-time</option>
                  </select>
                </div>
                <div>
                  <label className="label">Hours/week</label>
                  <input type="number" value={hoursPerWeek} onChange={e => setHoursPerWeek(e.target.value)} className="input" placeholder="e.g. 5" />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Positions available</label>
                  <input type="number" value={positions} onChange={e => setPositions(e.target.value)} className="input" min="1" />
                </div>
                <div>
                  <label className="label">Application URL</label>
                  <input type="url" value={applicationUrl} onChange={e => setApplicationUrl(e.target.value)} className="input" placeholder="https://..." />
                </div>
              </div>
              <div>
                <label className="label">Skills required <span className="text-forest-400 font-normal">(comma separated)</span></label>
                <input value={skills} onChange={e => setSkills(e.target.value)} className="input" placeholder="Teaching, Communication, Hindi" />
              </div>
            </div>
            {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-4 py-2">{error}</p>}
            <button type="submit" className="btn-primary w-full justify-center text-base py-3">
              <Eye className="w-4 h-4" /> Preview Listing
            </button>
          </form>
        )}

        {step === 'preview' && existingOrg && (
          <div className="space-y-6">
            <div>
              <h1 className="font-display text-3xl font-bold text-forest-900 mb-1">Preview your listing</h1>
              <p className="text-sm text-forest-500">This is exactly how seekers will see your role.</p>
            </div>
            <div className="bg-white rounded-2xl border-2 border-forest-300 shadow-lg overflow-hidden">
              <div className="p-6 border-b border-forest-50">
                <div className="flex flex-wrap gap-2 mb-3">
                  <span className={cn('badge', CATEGORY_COLORS[category])}>{CATEGORY_LABELS[category]}</span>
                  <span className={cn('badge', compType === 'unpaid' ? 'bg-forest-100 text-forest-700' : 'bg-amber-100 text-amber-800')}>
                    {formatCompensation(compType, compAmount ? parseFloat(compAmount) : null)}
                  </span>
                </div>
                <h2 className="font-display text-2xl font-bold text-forest-900 mb-2">{title}</h2>
                <div className="flex items-center gap-2 text-forest-500 text-sm">
                  <Building2 className="w-4 h-4" />
                  <span className="font-medium">{existingOrg.name}</span>
                  {existingOrg.status === 'verified' && (
                    <span className="w-4 h-4 bg-forest-500 rounded-full flex items-center justify-center text-white text-[9px] font-bold">✓</span>
                  )}
                </div>
              </div>
              <div className="p-6 border-b border-forest-50">
                <div className="flex flex-wrap gap-4 text-sm text-forest-600 mb-5">
                  <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-forest-400" />{city || existingOrg.city}</span>
                  <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-forest-400" />{COMMITMENT_LABELS[commitment]}{hoursPerWeek && ` · ${hoursPerWeek} hrs/week`}</span>
                  <span className="flex items-center gap-1.5"><Users className="w-4 h-4 text-forest-400" />{positions} position{parseInt(positions) !== 1 ? 's' : ''} available</span>
                </div>
                <p className="text-forest-700 text-sm leading-relaxed whitespace-pre-line">{description}</p>
              </div>
              {skills && (
                <div className="p-6 border-b border-forest-50">
                  <p className="text-xs font-semibold text-forest-500 uppercase tracking-wide mb-3">Skills wanted</p>
                  <div className="flex flex-wrap gap-2">
                    {skills.split(',').map(s => s.trim()).filter(Boolean).map(skill => (
                      <span key={skill} className="badge bg-forest-50 text-forest-700 border border-forest-200">{skill}</span>
                    ))}
                  </div>
                </div>
              )}
              <div className="p-6 bg-forest-50">
                <div className="btn-primary w-full justify-center opacity-60 cursor-not-allowed">Express Interest (visible to seekers)</div>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep('listing')} className="btn-secondary flex-1 justify-center">
                <ArrowLeft className="w-4 h-4" /> Edit
              </button>
              <button onClick={handlePublish} disabled={loading} className="btn-primary flex-1 justify-center text-base py-3">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : '🚀 Publish Live'}
              </button>
            </div>
            {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-4 py-2">{error}</p>}
          </div>
        )}
      </div>
      <Footer />
    </div>
  )
}