'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })

    const data = await res.json()

    if (!res.ok) {
      setError(data.error || 'Login failed')
      setLoading(false)
      return
    }

    router.push('/')
    router.refresh()
  }

  return (
    <main className="min-h-screen bg-white flex items-center justify-center">
      <div className="w-full max-w-sm px-6">
        <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-4">Group Orbit</p>
        <h1 className="text-4xl font-serif mb-2 text-[#0A0A0A]">Sign In</h1>
        <p className="text-[#6B6B6B] mb-10 font-sans text-sm">Welcome back to the cosmos.</p>

        {error && (
          <div className="border border-red-200 bg-red-50 p-4 mb-6">
            <p className="font-mono text-xs text-red-600">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] block mb-2">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-transparent border border-[#E5E5E5] px-4 py-3 text-[#0A0A0A] font-mono text-sm focus:outline-none focus:border-[#0A0A0A] transition-colors placeholder:text-[#999]"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] block mb-2">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-transparent border border-[#E5E5E5] px-4 py-3 text-[#0A0A0A] font-mono text-sm focus:outline-none focus:border-[#0A0A0A] transition-colors"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full border border-[#0A0A0A] text-[#0A0A0A] px-6 py-4 font-mono text-xs tracking-widest uppercase hover:bg-[#0A0A0A] hover:text-white transition-colors disabled:opacity-30"
          >
            {loading ? 'Signing in\u2026' : 'Sign In \u2192'}
          </button>
        </form>

        <p className="mt-8 text-center font-mono text-xs text-[#6B6B6B]">
          No account?{' '}
          <Link href="/signup" className="text-[#0A0A0A] hover:underline">
            Join with invite code
          </Link>
        </p>
      </div>
    </main>
  )
}
