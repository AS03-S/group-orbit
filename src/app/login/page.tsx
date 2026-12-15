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
    <main className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
      <div className="w-full max-w-sm px-6">
        <p className="font-mono text-xs tracking-widest uppercase text-[#888880] mb-4">Group Orbit</p>
        <h1 className="text-4xl font-serif mb-2">Sign In</h1>
        <p className="text-[#555550] mb-10 font-sans text-sm">Welcome back to the cosmos.</p>

        {error && (
          <div className="border border-red-800 bg-red-950/20 p-4 mb-6">
            <p className="font-mono text-xs text-red-400">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="font-mono text-xs tracking-widest uppercase text-[#888880] block mb-2">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-transparent border border-[#2a2a28] px-4 py-3 text-[#f5f5f0] font-mono text-sm focus:outline-none focus:border-[#f5f5f0] transition-colors placeholder:text-[#555550]"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="font-mono text-xs tracking-widest uppercase text-[#888880] block mb-2">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-transparent border border-[#2a2a28] px-4 py-3 text-[#f5f5f0] font-mono text-sm focus:outline-none focus:border-[#f5f5f0] transition-colors"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full border border-[#f5f5f0] px-6 py-4 font-mono text-xs tracking-widest uppercase hover:bg-[#f5f5f0] hover:text-[#0a0a0a] transition-colors disabled:opacity-30"
          >
            {loading ? 'Signing in…' : 'Sign In →'}
          </button>
        </form>

        <p className="mt-8 text-center font-mono text-xs text-[#555550]">
          No account?{' '}
          <Link href="/signup" className="text-[#f5f5f0] hover:underline">
            Join with invite code
          </Link>
        </p>
      </div>
    </main>
  )
}
