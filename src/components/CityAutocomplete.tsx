'use client'

import { useState, useRef, useEffect, useCallback } from 'react'

type PhotonFeature = {
  geometry: { coordinates: [number, number] } // [lon, lat]
  properties: {
    name?: string
    city?: string
    state?: string
    country?: string
    county?: string
  }
}

type CitySelection = {
  display: string
  lat: number
  lng: number
}

function formatFeature(f: PhotonFeature): string {
  const p = f.properties
  const parts: string[] = []
  if (p.name) parts.push(p.name)
  if (p.state && p.state !== p.name) parts.push(p.state)
  if (p.country) parts.push(p.country)
  return parts.join(', ') || 'Unknown'
}

export default function CityAutocomplete({
  value,
  onSelect,
}: {
  value: string
  onSelect: (selection: CitySelection) => void
}) {
  const [query, setQuery] = useState(value)
  const [results, setResults] = useState<PhotonFeature[]>([])
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [loading, setLoading] = useState(false)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const debounceRef = useRef<NodeJS.Timeout | null>(null)
  const selectedRef = useRef(false)

  // Sync external value changes
  useEffect(() => {
    if (value !== query && !selectedRef.current) {
      setQuery(value)
    }
    selectedRef.current = false
  }, [value]) // eslint-disable-line react-hooks/exhaustive-deps

  const fetchSuggestions = useCallback(async (q: string) => {
    if (q.length < 2) {
      setResults([])
      setOpen(false)
      return
    }

    setLoading(true)
    try {
      const res = await fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=5&lang=en`
      )
      if (!res.ok) return
      const data = await res.json()
      const features: PhotonFeature[] = data.features || []
      setResults(features)
      setOpen(features.length > 0)
      setActiveIndex(-1)
    } catch {
      // Silently fail — user can still type
    } finally {
      setLoading(false)
    }
  }, [])

  function handleInputChange(val: string) {
    setQuery(val)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => fetchSuggestions(val), 300)
  }

  function selectItem(feature: PhotonFeature) {
    const display = formatFeature(feature)
    const [lon, lat] = feature.geometry.coordinates
    selectedRef.current = true
    setQuery(display)
    setOpen(false)
    setResults([])
    onSelect({ display, lat, lng: lon })
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!open || results.length === 0) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => (i < results.length - 1 ? i + 1 : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => (i > 0 ? i - 1 : results.length - 1))
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault()
      selectItem(results[activeIndex])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  // Close on click outside
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <div ref={wrapperRef} className="relative">
      <input
        type="text"
        required
        value={query}
        onChange={(e) => handleInputChange(e.target.value)}
        onFocus={() => results.length > 0 && setOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder="e.g. New York, USA"
        autoComplete="off"
        className="w-full bg-transparent border border-[#2a2a28] px-4 py-3 text-[#f5f5f0] font-serif text-lg focus:outline-none focus:border-[#f5f5f0] transition-colors placeholder:text-[#555550]"
      />

      {loading && (
        <div className="absolute right-4 top-1/2 -translate-y-1/2">
          <div className="w-3 h-3 border border-[#555550] border-t-[#f5f5f0] rounded-full animate-spin" />
        </div>
      )}

      {open && results.length > 0 && (
        <ul className="absolute z-50 left-0 right-0 top-full mt-px bg-[#0a0a0a] border border-[#2a2a28] max-h-60 overflow-y-auto">
          {results.map((feature, i) => {
            const display = formatFeature(feature)
            const p = feature.properties
            const sub = [p.county, p.state, p.country].filter(Boolean).join(', ')

            return (
              <li
                key={`${display}-${i}`}
                onMouseDown={() => selectItem(feature)}
                onMouseEnter={() => setActiveIndex(i)}
                className={`px-4 py-3 cursor-pointer border-b border-[#1a1a18] last:border-b-0 transition-colors ${
                  i === activeIndex ? 'bg-[#1a1a18]' : 'hover:bg-[#111111]'
                }`}
              >
                <p className="text-[#f5f5f0] font-serif text-sm">{p.name || display}</p>
                {sub && (
                  <p className="font-mono text-[10px] tracking-wider uppercase text-[#555550] mt-0.5">{sub}</p>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
