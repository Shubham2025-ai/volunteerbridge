'use client'
import { Suspense } from 'react'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Heart, Loader2 } from 'lucide-react'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const next = searchParams.get('next') || '/'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error: err } = await supabase.auth.signInWithPassword({ email, password })
    if (err) { setError(err.message) }
    else { router.push(next) }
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
          <h1 className="font-display text-2xl font-bold text-forest-900 mb-1">Welcome back</h1>
          <p className="text-sm text-forest-500 mb-6">Sign in to access your profile and saved opportunities.</p>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="label">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="input" placeholder="you@example.com" required />
            </div>
            <div>
              <label className="label">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="input" placeholder="••••••••" required />
            </div>
            {error && <p className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign In'}
            </button>
          </form>
          <p className="text-center text-sm text-forest-500 mt-5">
            No account? <Link href="/auth/signup" className="text-forest-700 font-semibold hover:text-forest-900">Sign up free</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-forest-950" />}>
      <LoginForm />
    </Suspense>
  )
}