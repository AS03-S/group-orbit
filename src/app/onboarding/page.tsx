'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import CityAutocomplete from '@/components/CityAutocomplete'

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
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)

  useEffect(() => {
    async function check() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', user.id)
        .single()
      if (profile) router.push('/home')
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
        body: JSON.stringify({ ...form, birthLat: coords?.lat, birthLng: coords?.lng }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Something went wrong')
      }

      await res.json()
      setStep('done')
      setTimeout(() => router.push('/home'), 1200)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      setStep('form')
    }
  }

  if (step === 'loading') {
    return (
      <main className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-4 animate-pulse">
            Computing natal chart...
          </p>
          <p className="font-mono text-xs text-[#6B6B6B]">Consulting the ephemeris</p>
        </div>
      </main>
    )
  }

  if (step === 'done') {
    return (
      <main className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="font-mono text-xs tracking-widest uppercase text-[#0A0A0A] mb-4">Chart Generated</p>
          <p className="font-mono text-xs text-[#6B6B6B]">Loading your dashboard...</p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-white">
      <header className="border-b border-[#E5E5E5] px-6 py-5">
        <span className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B]">Group Orbit / Onboarding</span>
      </header>

      <div className="max-w-lg mx-auto px-6 py-16">
        <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-4">Step 1 of 1</p>
        <h1 className="text-4xl font-serif mb-2 text-[#0A0A0A]">Your Natal Chart</h1>
        <p className="text-[#6B6B6B] mb-12 leading-relaxed font-sans">
          Enter your birth details to compute your full natal chart. Exact birth time is needed for accurate Rising sign and house placements.
        </p>

        {error && (
          <div className="border border-red-200 bg-red-50 p-4 mb-8">
            <p className="font-mono text-xs text-red-600">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <label className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] block mb-2">
              Name
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your name"
              className="w-full bg-transparent border border-[#E5E5E5] px-4 py-3 text-[#0A0A0A] font-serif text-lg focus:outline-none focus:border-[#0A0A0A] transition-colors placeholder:text-[#999]"
            />
          </div>

          <div>
            <label className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] block mb-2">
              Birth Date
            </label>
            <input
              type="date"
              required
              value={form.birthDate}
              onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
              className="w-full bg-transparent border border-[#E5E5E5] px-4 py-3 text-[#0A0A0A] font-mono focus:outline-none focus:border-[#0A0A0A] transition-colors [color-scheme:light]"
            />
          </div>

          <div>
            <label className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] block mb-2">
              Birth Time <span className="text-[#6B6B6B] normal-case tracking-normal font-sans text-xs">(24h, exact for Rising)</span>
            </label>
            <input
              type="time"
              required
              value={form.birthTime}
              onChange={(e) => setForm({ ...form, birthTime: e.target.value })}
              className="w-full bg-transparent border border-[#E5E5E5] px-4 py-3 text-[#0A0A0A] font-mono focus:outline-none focus:border-[#0A0A0A] transition-colors [color-scheme:light]"
            />
          </div>

          <div>
            <label className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] block mb-2">
              Birth City
            </label>
            <CityAutocomplete
              value={form.birthCity}
              onSelect={({ display, lat, lng }) => {
                setForm({ ...form, birthCity: display })
                setCoords({ lat, lng })
              }}
            />
          </div>

          <button
            type="submit"
            className="w-full border border-[#0A0A0A] text-[#0A0A0A] px-6 py-4 font-mono text-xs tracking-widest uppercase hover:bg-[#0A0A0A] hover:text-white transition-colors"
          >
            {'Generate My Chart \u2192'}
          </button>
        </form>
      </div>
    </main>
  )
}
