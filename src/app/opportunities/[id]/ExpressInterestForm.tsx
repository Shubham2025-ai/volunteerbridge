'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Send, CheckCircle2 } from 'lucide-react'

interface Props {
  opportunityId: string
  orgName?: string
}

export default function ExpressInterestForm({ opportunityId, orgName }: Props) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { data: { user } } = await supabase.auth.getUser()

    const { error: err } = await supabase.from('expressions_of_interest').insert({
      opportunity_id: opportunityId,
      user_id: user?.id || null,
      name,
      email,
      message: message || null,
    })

    if (err) {
      setError('Something went wrong. Please try again.')
      setLoading(false)
      return
    }

    // Send confirmation email
    await fetch('/api/notify-interest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, orgName, opportunityId }),
    })

    setDone(true)
    setLoading(false)
  }

  if (done) {
    return (
      <div className="text-center py-4">
        <CheckCircle2 className="w-10 h-10 text-forest-500 mx-auto mb-3" />
        <h3 className="font-display font-semibold text-forest-900 mb-1">Interest sent!</h3>
        <p className="text-xs text-forest-500">
          Check your email for confirmation. {orgName || 'The organization'} will be in touch soon.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="label">Your Name</label>
        <input value={name} onChange={e => setName(e.target.value)} className="input" placeholder="Priya Sharma" required />
      </div>
      <div>
        <label className="label">Email Address</label>
        <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="input" placeholder="priya@example.com" required />
      </div>
      <div>
        <label className="label">Short message <span className="text-forest-400 font-normal">(optional)</span></label>
        <textarea value={message} onChange={e => setMessage(e.target.value)} className="input resize-none h-20" placeholder="Tell them a bit about yourself..." />
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
      <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
        {loading ? <span className="animate-pulse">Sending...</span> : <><Send className="w-3.5 h-3.5" /> Express Interest</>}
      </button>
    </form>
  )
}