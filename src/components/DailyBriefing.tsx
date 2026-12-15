'use client'

import { useEffect, useState } from 'react'

type Briefing = {
  vibeCheck: string
  dos: string[]
  donts: string[]
  brutalRoast: string
  transitNotes: string[]
}

export default function DailyBriefing({ userId }: { userId: string }) {
  const [briefing, setBriefing] = useState<Briefing | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch(`/api/daily/${userId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) setError(data.error)
        else setBriefing(data)
      })
      .catch(() => setError('Failed to load briefing'))
      .finally(() => setLoading(false))
  }, [userId])

  if (loading) {
    return (
      <div className="border border-[#2a2a28] p-8">
        <p className="font-mono text-xs tracking-widest uppercase text-[#555550] animate-pulse">
          Consulting the cosmos…
        </p>
      </div>
    )
  }

  if (error || !briefing) {
    return (
      <div className="border border-[#2a2a28] p-8">
        <p className="font-mono text-xs text-red-400">{error || 'No briefing available'}</p>
        <p className="font-mono text-xs text-[#555550] mt-2">Add your GEMINI_API_KEY to .env.local to enable AI briefings</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="border border-[#2a2a28] p-6">
        <p className="font-mono text-xs tracking-widest uppercase text-[#888880] mb-3">Vibe Check</p>
        <p className="text-[#f5f5f0] leading-relaxed font-sans">{briefing.vibeCheck}</p>
      </div>

      <div className="grid grid-cols-2 gap-px bg-[#2a2a28]">
        <div className="bg-[#0a0a0a] p-5">
          <p className="font-mono text-xs tracking-widest uppercase text-[#888880] mb-4">Do</p>
          <ul className="space-y-3">
            {briefing.dos.map((d, i) => (
              <li key={i} className="font-mono text-xs text-[#f5f5f0] flex gap-2">
                <span className="text-[#555550]">→</span>
                {d}
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-[#0a0a0a] p-5">
          <p className="font-mono text-xs tracking-widest uppercase text-[#888880] mb-4">Don&apos;t</p>
          <ul className="space-y-3">
            {briefing.donts.map((d, i) => (
              <li key={i} className="font-mono text-xs text-[#f5f5f0] flex gap-2">
                <span className="text-[#555550]">✕</span>
                {d}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-2 border-[#f5f5f0] p-6">
        <p className="font-mono text-xs tracking-widest uppercase text-[#f5f5f0] mb-3">Brutal Roast</p>
        <p className="text-[#f5f5f0] leading-relaxed italic font-serif">
          &ldquo;{briefing.brutalRoast}&rdquo;
        </p>
      </div>

      {briefing.transitNotes?.length > 0 && (
        <div className="border border-[#2a2a28] p-5">
          <p className="font-mono text-xs tracking-widest uppercase text-[#555550] mb-3">Active Transits</p>
          <ul className="space-y-1">
            {briefing.transitNotes.map((n, i) => (
              <li key={i} className="font-mono text-xs text-[#888880]">{n}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
