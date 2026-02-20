'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Heart, Loader2 } from 'lucide-react'

export default function SignupPage() {
  const router = useRouter()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const supabase = createClient()

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error: err } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    })
    if (err) { setError(err.message) }
    else {
  // Create profile manually
  const { data: { user } } = await supabase.auth.getUser()
  if (user) {
    await supabase.from('profiles').upsert({
      id: user.id,
      email: user.email,
      full_name: fullName,
    })
  }
  router.push('/')
}
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-forest-950 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <Link href="/" className="flex items-center gap-2 justify-center mb-8">
          <span className="w-9 h-9 bg-forest-700 rounded-xl flex items-center justify-center">
            <Heart className="w-5 h-5 text-amber-400 fill-amber-400" />
          </span>
          <span className="font-display font-bold text-2xl text-cream-50">VolunteerBridge</span>
        </Link>

        <div className="bg-white rounded-2xl p-8 shadow-xl">
          {done ? (
            <div className="text-center py-4">
              <div className="text-4xl mb-4">📬</div>
              <h2 className="font-display text-xl font-bold text-forest-900 mb-2">Check your email</h2>
              <p className="text-sm text-forest-500">We sent a confirmation link to <strong>{email}</strong>. Click it to activate your account.</p>
            </div>
          ) : (
            <>
              <h1 className="font-display text-2xl font-bold text-forest-900 mb-1">Create your account</h1>
              <p className="text-sm text-forest-500 mb-6">Free to join. Start finding meaningful work today.</p>

              <form onSubmit={handleSignup} className="space-y-4">
                <div>
                  <label className="label">Full Name</label>
                  <input value={fullName} onChange={e => setFullName(e.target.value)} className="input" placeholder="Priya Sharma" required />
                </div>
                <div>
                  <label className="label">Email</label>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="input" placeholder="priya@example.com" required />
                </div>
                <div>
                  <label className="label">Password</label>
                  <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="input" placeholder="At least 8 characters" minLength={8} required />
                </div>

                {error && <p className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}

                <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Account'}
                </button>
              </form>

              <p className="text-center text-sm text-forest-500 mt-5">
                Already have an account? <Link href="/auth/login" className="text-forest-700 font-semibold hover:text-forest-900">Sign in</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
