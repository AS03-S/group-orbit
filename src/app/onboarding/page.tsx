'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function OnboardingPage() {
  const router = useRouter()
  const supabase = createClient()
  const [step, setStep] = useState<'form' | 'loading' | 'done'>('form')
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState({
    name: '',
    birthDate: '',
    birthTime: '',
    birthCity: '',
  })

  useEffect(() => {
    async function check() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', user.id)
        .single()
      if (profile) router.push(`/dashboard/${profile.id}`)
    }
    check()
  }, [router, supabase])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStep('loading')
    setError(null)

    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Something went wrong')
      }

      const user = await res.json()
      setStep('done')
      setTimeout(() => router.push(`/dashboard/${user.id}`), 1200)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      setStep('form')
    }
  }

  if (step === 'loading') {
    return (
      <main className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <p className="font-mono text-xs tracking-widest uppercase text-[#888880] mb-4 animate-pulse">
            Computing natal chart…
          </p>
          <p className="font-mono text-xs text-[#555550]">Consulting the ephemeris</p>
        </div>
      </main>
    )
  }

  if (step === 'done') {
    return (
      <main className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <p className="font-mono text-xs tracking-widest uppercase text-[#f5f5f0] mb-4">Chart Generated</p>
          <p className="font-mono text-xs text-[#888880]">Loading your dashboard…</p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#0a0a0a]">
      <header className="border-b border-[#2a2a28] px-6 py-5">
        <span className="font-mono text-xs tracking-widest uppercase text-[#888880]">Group Orbit / Onboarding</span>
      </header>

      <div className="max-w-lg mx-auto px-6 py-16">
        <p className="font-mono text-xs tracking-widest uppercase text-[#888880] mb-4">Step 1 of 1</p>
        <h1 className="text-4xl font-serif mb-2">Your Natal Chart</h1>
        <p className="text-[#888880] mb-12 leading-relaxed font-sans">
          Enter your birth details to compute your full natal chart. Exact birth time is needed for accurate Rising sign and house placements.
        </p>

        {error && (
          <div className="border border-red-800 bg-red-950/20 p-4 mb-8">
            <p className="font-mono text-xs text-red-400">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <label className="font-mono text-xs tracking-widest uppercase text-[#888880] block mb-2">
              Name
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your name"
              className="w-full bg-transparent border border-[#2a2a28] px-4 py-3 text-[#f5f5f0] font-serif text-lg focus:outline-none focus:border-[#f5f5f0] transition-colors placeholder:text-[#555550]"
            />
          </div>

          <div>
            <label className="font-mono text-xs tracking-widest uppercase text-[#888880] block mb-2">
              Birth Date
            </label>
            <input
              type="date"
              required
              value={form.birthDate}
              onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
              className="w-full bg-transparent border border-[#2a2a28] px-4 py-3 text-[#f5f5f0] font-mono focus:outline-none focus:border-[#f5f5f0] transition-colors [color-scheme:dark]"
            />
          </div>

          <div>
            <label className="font-mono text-xs tracking-widest uppercase text-[#888880] block mb-2">
              Birth Time <span className="text-[#555550] normal-case tracking-normal font-sans text-xs">(24h, exact for Rising)</span>
            </label>
            <input
              type="time"
              required
              value={form.birthTime}
              onChange={(e) => setForm({ ...form, birthTime: e.target.value })}
              className="w-full bg-transparent border border-[#2a2a28] px-4 py-3 text-[#f5f5f0] font-mono focus:outline-none focus:border-[#f5f5f0] transition-colors [color-scheme:dark]"
            />
          </div>

          <div>
            <label className="font-mono text-xs tracking-widest uppercase text-[#888880] block mb-2">
              Birth City
            </label>
            <input
              type="text"
              required
              value={form.birthCity}
              onChange={(e) => setForm({ ...form, birthCity: e.target.value })}
              placeholder="e.g. New York, USA"
              className="w-full bg-transparent border border-[#2a2a28] px-4 py-3 text-[#f5f5f0] font-serif text-lg focus:outline-none focus:border-[#f5f5f0] transition-colors placeholder:text-[#555550]"
            />
          </div>

          <button
            type="submit"
            className="w-full border border-[#f5f5f0] px-6 py-4 font-mono text-xs tracking-widest uppercase hover:bg-[#f5f5f0] hover:text-[#0a0a0a] transition-colors"
          >
            Generate My Chart →
          </button>
        </form>
      </div>
    </main>
  )
}
