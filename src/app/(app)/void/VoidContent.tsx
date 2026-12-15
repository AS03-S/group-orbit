'use client'

import { useState, useEffect } from 'react'

type HistoryItem = {
  id: string
  question: string
  answer: string
  created_at: string
}

const PROMPT_CHIPS = [
  'Will this work out?',
  'What am I avoiding?',
  'What do they think of me?',
  'Should I stay or go?',
  "What's blocking me?",
]

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export default function VoidContent({ userId, name }: { userId: string; name: string }) {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [historyLoading, setHistoryLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/void/history/${userId}`)
      .then((r) => {
        if (!r.ok) throw new Error('Failed to load history')
        return r.json()
      })
      .then(setHistory)
      .catch(() => {})
      .finally(() => setHistoryLoading(false))
  }, [userId])

  async function handleAsk() {
    if (!question.trim() || loading) return

    setLoading(true)
    setError(null)
    setAnswer(null)

    try {
      const res = await fetch('/api/void', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: question.trim() }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Something went wrong')
        return
      }

      setAnswer(data.answer)

      // Prepend to history
      setHistory((prev) => [
        {
          id: crypto.randomUUID(),
          question: question.trim(),
          answer: data.answer,
          created_at: new Date().toISOString(),
        },
        ...prev,
      ].slice(0, 20))

      setQuestion('')
    } catch {
      setError('Failed to reach the cosmos. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-lg mx-auto px-6 pt-12 pb-24">
      {/* Header */}
      <h1 className="font-serif text-3xl text-[#0A0A0A] mb-1">The Void</h1>
      <p className="text-sm text-[#6B6B6B] mb-8">Ask the universe a question</p>

      {/* Input */}
      <textarea
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="What do you need to know?"
        rows={3}
        className="w-full border border-[#E5E5E5] p-4 text-sm text-[#0A0A0A] placeholder-[#6B6B6B] resize-none focus:outline-none focus:border-[#0A0A0A] transition-colors bg-white"
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleAsk()
          }
        }}
      />

      {/* Prompt chips */}
      <div className="flex flex-wrap gap-2 mt-3 mb-4">
        {PROMPT_CHIPS.map((chip) => (
          <button
            key={chip}
            onClick={() => setQuestion(chip)}
            className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] border border-[#E5E5E5] px-3 py-1.5 hover:bg-[#F7F7F7] transition-colors"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Ask button */}
      <button
        onClick={handleAsk}
        disabled={!question.trim() || loading}
        className="w-full bg-[#0A0A0A] text-white py-3 text-sm font-mono tracking-widest uppercase disabled:opacity-40 hover:opacity-80 transition-opacity"
      >
        {loading ? 'Asking...' : 'Ask'}
      </button>

      {/* Loading state */}
      {loading && (
        <div className="mt-8 text-center">
          <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] animate-pulse">
            The cosmos is considering...
          </p>
        </div>
      )}

      {/* Error */}
      {error && (
        <p className="mt-4 text-sm text-red-600">{error}</p>
      )}

      {/* Answer */}
      {answer && !loading && (
        <div className="mt-8 bg-[#F7F7F7] p-6">
          <p className="font-serif text-lg italic text-[#0A0A0A] leading-relaxed">
            {answer}
          </p>
        </div>
      )}

      {/* History */}
      <div className="border-t border-[#E5E5E5] pt-8 mt-10">
        <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-4">
          Past Questions
        </p>

        {historyLoading && (
          <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] animate-pulse">
            Loading history...
          </p>
        )}

        {!historyLoading && history.length === 0 && (
          <p className="text-sm text-[#6B6B6B]">
            No questions yet. The void awaits.
          </p>
        )}

        <div className="space-y-3">
          {history.map((item) => (
            <div key={item.id} className="border border-[#E5E5E5] p-4">
              <p className="text-sm font-semibold text-[#0A0A0A] mb-2">
                {item.question}
              </p>
              <p className="text-sm text-[#0A0A0A] leading-relaxed mb-3">
                {item.answer}
              </p>
              <p className="font-mono text-xs text-[#6B6B6B]">
                {formatDate(item.created_at)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
