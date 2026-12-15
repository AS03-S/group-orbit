'use client'

import { useState } from 'react'
import Link from 'next/link'

type CompatibilityReport = {
  coreDynamic: string
  whereYouClick: string
  whereYouClash: string
  communicationStyle: string
  survivalGuide: string
  chaosMeter: number
}

type Mode = 'romantic' | 'friendship' | 'coworker'

const MODES: { key: Mode; label: string }[] = [
  { key: 'romantic', label: 'Romantic' },
  { key: 'friendship', label: 'Friendship' },
  { key: 'coworker', label: 'Coworker' },
]

function ChaosMeter({ value }: { value: number }) {
  return (
    <div className="flex gap-1.5 items-center">
      {Array.from({ length: 10 }, (_, i) => (
        <div
          key={i}
          className={`w-3 h-3 rounded-full ${
            i < value ? 'bg-[#0A0A0A]' : 'bg-[#E5E5E5]'
          }`}
        />
      ))}
      <span className="font-mono text-xs text-[#6B6B6B] ml-2">{value}/10</span>
    </div>
  )
}

export default function CompatibilityView({
  userId,
  friendId,
  myName,
  friendName,
  myBig3,
  friendBig3,
}: {
  userId: string
  friendId: string
  myName: string
  friendName: string
  myBig3: string
  friendBig3: string
}) {
  const [mode, setMode] = useState<Mode>('romantic')
  const [report, setReport] = useState<CompatibilityReport | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loadedMode, setLoadedMode] = useState<Mode | null>(null)

  async function fetchReport(selectedMode: Mode) {
    setMode(selectedMode)
    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/compatibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId1: userId, userId2: friendId, mode: selectedMode }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Failed to compute synastry')
        return
      }

      setReport(data.report)
      setLoadedMode(selectedMode)
    } catch {
      setError('Failed to reach the cosmos. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-lg mx-auto px-6 pt-12 pb-24">
      {/* Back link */}
      <Link
        href="/group"
        className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] hover:text-[#0A0A0A] transition-colors"
      >
        &larr; Back to Group
      </Link>

      {/* Names */}
      <h1 className="font-serif text-3xl text-[#0A0A0A] mt-6 mb-1">
        {myName} &amp; {friendName}
      </h1>
      <div className="flex flex-col gap-0.5 mb-8">
        <p className="font-mono text-xs text-[#6B6B6B]">{myName}: {myBig3}</p>
        <p className="font-mono text-xs text-[#6B6B6B]">{friendName}: {friendBig3}</p>
      </div>

      {/* Mode tabs */}
      <div className="flex gap-2 mb-8">
        {MODES.map((m) => (
          <button
            key={m.key}
            onClick={() => fetchReport(m.key)}
            disabled={loading}
            className={`px-4 py-2 text-xs font-mono tracking-widest uppercase rounded-full transition-colors ${
              mode === m.key && loadedMode === m.key
                ? 'bg-[#0A0A0A] text-white'
                : 'border border-[#E5E5E5] text-[#6B6B6B] hover:bg-[#F7F7F7]'
            } disabled:opacity-50`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] animate-pulse">
          Computing synastry...
        </p>
      )}

      {/* Error */}
      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      {/* Prompt to select */}
      {!report && !loading && !error && (
        <p className="text-sm text-[#6B6B6B]">
          Choose a mode above to see your compatibility report.
        </p>
      )}

      {/* Report */}
      {report && !loading && (
        <div className="space-y-6">
          {/* Core Dynamic */}
          <div>
            <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-2">
              Core Dynamic
            </p>
            <p className="font-serif text-base text-[#0A0A0A] leading-relaxed">
              {report.coreDynamic}
            </p>
          </div>

          {/* Where You Click */}
          <div className="border-l-2 border-green-600 pl-4">
            <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-2">
              Where You Click
            </p>
            <p className="text-sm text-[#0A0A0A] leading-relaxed">
              {report.whereYouClick}
            </p>
          </div>

          {/* Where You Clash */}
          <div className="border-l-2 border-red-600 pl-4">
            <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-2">
              Where You Clash
            </p>
            <p className="text-sm text-[#0A0A0A] leading-relaxed">
              {report.whereYouClash}
            </p>
          </div>

          {/* Communication Style */}
          <div>
            <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-2">
              Communication Style
            </p>
            <p className="text-sm text-[#0A0A0A] leading-relaxed">
              {report.communicationStyle}
            </p>
          </div>

          {/* Survival Guide */}
          <div className="bg-[#F7F7F7] p-5">
            <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-2">
              Survival Guide
            </p>
            <p className="text-sm text-[#0A0A0A] leading-relaxed">
              {report.survivalGuide}
            </p>
          </div>

          {/* Chaos Meter */}
          <div>
            <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-3">
              Chaos Meter
            </p>
            <ChaosMeter value={report.chaosMeter} />
          </div>
        </div>
      )}
    </div>
  )
}
