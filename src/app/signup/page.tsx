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
      <main className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="w-full max-w-sm px-6 text-center">
          <p className="font-mono text-xs tracking-widest uppercase text-[#888880] mb-4">Almost There</p>
          <h1 className="text-3xl font-serif mb-4">Check Your Email</h1>
          <p className="text-[#888880] font-sans text-sm mb-8">
            We sent a confirmation link to <span className="text-[#f5f5f0]">{form.email}</span>.
            Click it to activate your account, then come back and sign in.
          </p>
          <Link
            href="/login"
            className="font-mono text-xs tracking-widest uppercase border border-[#f5f5f0] px-6 py-3 hover:bg-[#f5f5f0] hover:text-[#0a0a0a] transition-colors inline-block"
          >
            Go to Sign In →
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
      <div className="w-full max-w-sm px-6">
        <p className="font-mono text-xs tracking-widest uppercase text-[#888880] mb-4">Group Orbit</p>
        <h1 className="text-4xl font-serif mb-2">Join the Crew</h1>
        <p className="text-[#555550] mb-10 font-sans text-sm">You need an invite code from someone already in the group.</p>

        {error && (
          <div className="border border-red-800 bg-red-950/20 p-4 mb-6">
            <p className="font-mono text-xs text-red-400">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="font-mono text-xs tracking-widest uppercase text-[#888880] block mb-2">Invite Code</label>
            <input
              type="text"
              required
              value={form.inviteCode}
              onChange={(e) => setForm({ ...form, inviteCode: e.target.value })}
              className="w-full bg-transparent border border-[#2a2a28] px-4 py-3 text-[#f5f5f0] font-mono text-sm focus:outline-none focus:border-[#f5f5f0] transition-colors placeholder:text-[#555550]"
              placeholder="Enter invite code"
            />
          </div>

          <div>
            <label className="font-mono text-xs tracking-widest uppercase text-[#888880] block mb-2">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full bg-transparent border border-[#2a2a28] px-4 py-3 text-[#f5f5f0] font-mono text-sm focus:outline-none focus:border-[#f5f5f0] transition-colors placeholder:text-[#555550]"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="font-mono text-xs tracking-widest uppercase text-[#888880] block mb-2">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full bg-transparent border border-[#2a2a28] px-4 py-3 text-[#f5f5f0] font-mono text-sm focus:outline-none focus:border-[#f5f5f0] transition-colors"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full border border-[#f5f5f0] px-6 py-4 font-mono text-xs tracking-widest uppercase hover:bg-[#f5f5f0] hover:text-[#0a0a0a] transition-colors disabled:opacity-30"
          >
            {loading ? 'Creating account…' : 'Create Account →'}
          </button>
        </form>

        <p className="mt-8 text-center font-mono text-xs text-[#555550]">
          Already have an account?{' '}
          <Link href="/login" className="text-[#f5f5f0] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  )
}
