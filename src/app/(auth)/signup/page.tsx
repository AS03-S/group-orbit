'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function SignupPage() {
  const router = useRouter()
  const [form, setForm] = useState({ email: '', password: '', inviteCode: '' })
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [needsConfirmation, setNeedsConfirmation] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    const data = await res.json()

    if (!res.ok) {
      setError(data.error || 'Signup failed')
      setLoading(false)
      return
    }

    if (data.needsConfirmation) {
      setNeedsConfirmation(true)
      setLoading(false)
      return
    }

    router.push('/onboarding')
    router.refresh()
  }

  if (needsConfirmation) {
    return (
      <main className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-full max-w-sm px-6 text-center">
          <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-4">Almost There</p>
          <h1 className="text-3xl font-serif mb-4 text-[#0A0A0A]">Check Your Email</h1>
          <p className="text-[#6B6B6B] font-sans text-sm mb-8">
            We sent a confirmation link to <span className="text-[#0A0A0A]">{form.email}</span>.
            Click it to activate your account, then come back and sign in.
          </p>
          <Link
            href="/login"
            className="font-mono text-xs tracking-widest uppercase border border-[#0A0A0A] text-[#0A0A0A] px-6 py-3 hover:bg-[#0A0A0A] hover:text-white transition-colors inline-block"
          >
            Go to Sign In &rarr;
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-white flex items-center justify-center">
      <div className="w-full max-w-sm px-6">
        <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-4">Group Orbit</p>
        <h1 className="text-4xl font-serif mb-2 text-[#0A0A0A]">Join the Group</h1>
        <p className="text-[#6B6B6B] mb-10 font-sans text-sm">You need an invite code from someone already in the group.</p>

        {error && (
          <div className="border border-red-200 bg-red-50 p-4 mb-6">
            <p className="font-mono text-xs text-red-600">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] block mb-2">Invite Code</label>
            <input
              type="text"
              required
              value={form.inviteCode}
              onChange={(e) => setForm({ ...form, inviteCode: e.target.value })}
              className="w-full bg-transparent border border-[#E5E5E5] px-4 py-3 text-[#0A0A0A] font-mono text-sm focus:outline-none focus:border-[#0A0A0A] transition-colors placeholder:text-[#999]"
              placeholder="Enter invite code"
            />
          </div>

          <div>
            <label className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] block mb-2">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full bg-transparent border border-[#E5E5E5] px-4 py-3 text-[#0A0A0A] font-mono text-sm focus:outline-none focus:border-[#0A0A0A] transition-colors placeholder:text-[#999]"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] block mb-2">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full bg-transparent border border-[#E5E5E5] px-4 py-3 text-[#0A0A0A] font-mono text-sm focus:outline-none focus:border-[#0A0A0A] transition-colors"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full border border-[#0A0A0A] text-[#0A0A0A] px-6 py-4 font-mono text-xs tracking-widest uppercase hover:bg-[#0A0A0A] hover:text-white transition-colors disabled:opacity-30"
          >
            {loading ? 'Creating account\u2026' : 'Create Account \u2192'}
          </button>
        </form>

        <p className="mt-8 text-center font-mono text-xs text-[#6B6B6B]">
          Already have an account?{' '}
          <Link href="/login" className="text-[#0A0A0A] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  )
}
