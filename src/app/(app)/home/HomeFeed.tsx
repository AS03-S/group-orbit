'use client'

import { useState, useEffect } from 'react'

type PressurePoint = { text: string; intensity: number }

type DailyBriefing = {
  atAGlance: string
  dos: string[]
  donts: string[]
  pressurePoints: {
    self: PressurePoint
    social: PressurePoint
    work: PressurePoint
    love: PressurePoint
  }
  transitNotes: string[]
  cached: boolean
}

type TransitRadarData = {
  mainCharacter: { userId: string; name: string; reason: string } | null
  highlights: Array<{ userId: string; name: string; transit: string }>
}

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function formatDate(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

function IntensityDots({ intensity }: { intensity: number }) {
  return (
    <div className="flex gap-1 mt-2">
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className={`w-2 h-2 rounded-full ${
            i <= intensity ? 'bg-[#0A0A0A]' : 'bg-[#E5E5E5]'
          }`}
        />
      ))}
    </div>
  )
}

function PressurePointCard({ label, point }: { label: string; point: PressurePoint }) {
  return (
    <div className="border border-[#E5E5E5] p-4">
      <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-2">
        {label}
      </p>
      <p className="text-sm text-[#0A0A0A] leading-relaxed">{point.text}</p>
      <IntensityDots intensity={point.intensity} />
    </div>
  )
}

function TransitRadar() {
  const [data, setData] = useState<TransitRadarData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetch('/api/group/transit-radar')
      .then((r) => {
        if (!r.ok) throw new Error()
        return r.json()
      })
      .then(setData)
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [])

  if (error) return null
  if (loading) {
    return (
      <div className="border-t border-[#E5E5E5] pt-8 mt-8">
        <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B]">
          Scanning the group...
        </p>
      </div>
    )
  }
  if (!data?.mainCharacter) return null

  return (
    <div className="border-t border-[#E5E5E5] pt-8 mt-8">
      <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-4">
        Transit Radar
      </p>

      <div className="bg-[#F7F7F7] p-5 mb-6">
        <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-1">
          Main Character
        </p>
        <p className="font-serif text-xl text-[#0A0A0A] mb-1">
          {data.mainCharacter.name}
        </p>
        <p className="text-sm text-[#6B6B6B] leading-relaxed">
          {data.mainCharacter.reason}
        </p>
      </div>

      <div className="space-y-3">
        {data.highlights.map((h) => (
          <div
            key={h.userId}
            className="flex items-baseline justify-between border-b border-[#E5E5E5] pb-3"
          >
            <span className="font-serif text-sm text-[#0A0A0A]">{h.name}</span>
            <span className="text-xs text-[#6B6B6B] ml-4 text-right">{h.transit}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function HomeFeed({ userId, name }: { userId: string; name: string }) {
  const [briefing, setBriefing] = useState<DailyBriefing | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch(`/api/daily/${userId}`)
      .then((r) => {
        if (!r.ok) throw new Error('Failed to load briefing')
        return r.json()
      })
      .then(setBriefing)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [userId])

  return (
    <div className="max-w-lg mx-auto px-6 pt-12">
      {/* Header */}
      <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-1">
        {formatDate()}
      </p>
      <h1 className="font-serif text-3xl text-[#0A0A0A] mb-8">
        {getGreeting()}, {name}
      </h1>

      {/* Loading state */}
      {loading && (
        <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] animate-pulse">
          Reading your chart...
        </p>
      )}

      {/* Error state */}
      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      {/* Briefing content */}
      {briefing && (
        <div className="space-y-8">
          {/* At a Glance */}
          <p className="font-serif text-2xl italic text-[#0A0A0A] leading-snug">
            {briefing.atAGlance}
          </p>

          {/* Dos and Don'ts */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-3">
                Do
              </p>
              <ul className="space-y-2">
                {briefing.dos.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-[#0A0A0A]">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-green-600 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-3">
                Don&apos;t
              </p>
              <ul className="space-y-2">
                {briefing.donts.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-[#0A0A0A]">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-red-600 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Pressure Points */}
          <div>
            <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-4">
              Pressure Points
            </p>
            <div className="grid grid-cols-2 gap-3">
              <PressurePointCard label="Self" point={briefing.pressurePoints.self} />
              <PressurePointCard label="Social" point={briefing.pressurePoints.social} />
              <PressurePointCard label="Work" point={briefing.pressurePoints.work} />
              <PressurePointCard label="Love" point={briefing.pressurePoints.love} />
            </div>
          </div>

          {/* Transit Notes */}
          {briefing.transitNotes.length > 0 && (
            <div className="border-t border-[#E5E5E5] pt-6">
              <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-3">
                Transit Notes
              </p>
              <ul className="space-y-1">
                {briefing.transitNotes.map((note, i) => (
                  <li key={i} className="font-mono text-xs text-[#6B6B6B]">{note}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Transit Radar */}
          <TransitRadar />
        </div>
      )}
    </div>
  )
}
