'use client'

import { useEffect, useState } from 'react'
import { X } from 'lucide-react'

type Report = {
  overallVibe: string
  communication: string
  emotionalSync: string
  clashPoints: string
  todayForecast: string
  chaosMeter: number
}

type Friend = {
  id: string
  name: string
  natalChart: { sunSign: string; moonSign: string; risingSign: string } | null
}

export default function CompatibilityModal({
  currentUserId,
  friend,
  onClose,
}: {
  currentUserId: string
  friend: Friend
  onClose: () => void
}) {
  const [report, setReport] = useState<Report | null>(null)
  const [summary, setSummary] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/compatibility', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId1: currentUserId, userId2: friend.id }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.error) setError(data.error)
        else {
          setReport(data.report)
          setSummary(data.summary)
        }
      })
      .catch(() => setError('Failed to load compatibility'))
      .finally(() => setLoading(false))
  }, [currentUserId, friend.id])

  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-[#0a0a0a] border border-[#2a2a28] max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-[#2a2a28] px-6 py-4 flex items-center justify-between sticky top-0 bg-[#0a0a0a]">
          <div>
            <p className="font-mono text-xs tracking-widest uppercase text-[#888880]">Synastry Report</p>
            <p className="font-serif text-lg mt-1">{friend.name}</p>
          </div>
          <button onClick={onClose} className="text-[#888880] hover:text-[#f5f5f0] transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="py-12 text-center">
              <p className="font-mono text-xs tracking-widest uppercase text-[#555550] animate-pulse">
                Computing synastry…
              </p>
            </div>
          ) : error ? (
            <div className="py-8">
              <p className="font-mono text-xs text-red-400">{error}</p>
              <p className="font-mono text-xs text-[#555550] mt-2">Add your GEMINI_API_KEY to .env.local to enable AI reports</p>
            </div>
          ) : report ? (
            <div className="space-y-6">
              <div className="border border-[#2a2a28] p-5">
                <p className="font-mono text-xs tracking-widest uppercase text-[#888880] mb-3">Chaos Meter</p>
                <div className="flex items-center gap-4">
                  <div className="flex-1 h-px bg-[#2a2a28] relative">
                    <div
                      className="absolute left-0 top-0 h-full bg-[#f5f5f0] transition-all"
                      style={{ width: `${(report.chaosMeter / 10) * 100}%` }}
                    />
                  </div>
                  <span className="font-mono text-2xl text-[#f5f5f0]">{report.chaosMeter}/10</span>
                </div>
              </div>

              {summary && (
                <div className="border border-[#2a2a28] p-5">
                  <p className="font-mono text-xs tracking-widest uppercase text-[#555550] mb-2">Key Aspects</p>
                  <p className="font-mono text-xs text-[#888880]">{summary}</p>
                </div>
              )}

              {[
                { label: 'Overall Vibe', text: report.overallVibe },
                { label: 'Communication', text: report.communication },
                { label: 'Emotional Sync', text: report.emotionalSync },
                { label: 'Clash Points', text: report.clashPoints },
                { label: "Today's Forecast", text: report.todayForecast },
              ].map(({ label, text }) => (
                <div key={label} className="border border-[#2a2a28] p-5">
                  <p className="font-mono text-xs tracking-widest uppercase text-[#888880] mb-3">{label}</p>
                  <p className="text-[#f5f5f0] leading-relaxed font-sans">{text}</p>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
