'use client'

import { useState, useRef, useEffect, useCallback } from 'react'

type NominatimPlace = {
  place_id: number
  lat: string
  lon: string
  display_name: string
  name?: string
  address?: {
    city?: string
    town?: string
    village?: string
    hamlet?: string
    municipality?: string
    state?: string
    country?: string
  }
}

type CitySelection = {
  display: string
  lat: number
  lng: number
}

function formatPlace(p: NominatimPlace): { name: string; sub: string } {
  const addr = p.address
  const city = addr?.city || addr?.town || addr?.village || addr?.municipality || addr?.hamlet || p.name || ''
  const parts: string[] = []
  if (addr?.state) parts.push(addr.state)
  if (addr?.country) parts.push(addr.country)
  return { name: city || p.display_name.split(',')[0], sub: parts.join(', ') }
}

export default function CityAutocomplete({
  value,
  onSelect,
}: {
  value: string
  onSelect: (selection: CitySelection) => void
}) {
  const [query, setQuery] = useState(value)
  const [results, setResults] = useState<NominatimPlace[]>([])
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
      const params = new URLSearchParams({
        q,
        format: 'json',
        addressdetails: '1',
        limit: '8',
        'accept-language': 'en',
        featuretype: 'city',
      })
      // Search for cities/towns/villages specifically
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?${params}`,
        { headers: { 'User-Agent': 'GroupOrbit/1.0' } }
      )
      if (!res.ok) return
      const places: NominatimPlace[] = await res.json()
      setResults(places)
      setOpen(places.length > 0)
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
    debounceRef.current = setTimeout(() => fetchSuggestions(val), 400)
  }

  function selectItem(place: NominatimPlace) {
    const { name, sub } = formatPlace(place)
    const display = sub ? `${name}, ${sub}` : name
    selectedRef.current = true
    setQuery(display)
    setOpen(false)
    setResults([])
    onSelect({ display, lat: parseFloat(place.lat), lng: parseFloat(place.lon) })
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
        className="w-full bg-transparent border border-[#E5E5E5] px-4 py-3 text-[#0A0A0A] font-serif text-lg focus:outline-none focus:border-[#0A0A0A] transition-colors placeholder:text-[#999]"
      />

      {loading && (
        <div className="absolute right-4 top-1/2 -translate-y-1/2">
          <div className="w-3 h-3 border border-[#999] border-t-[#0A0A0A] rounded-full animate-spin" />
        </div>
      )}

      {open && results.length > 0 && (
        <ul className="absolute z-50 left-0 right-0 top-full mt-px bg-white border border-[#E5E5E5] max-h-60 overflow-y-auto">
          {results.map((place, i) => {
            const { name, sub } = formatPlace(place)

            return (
              <li
                key={`${place.place_id}-${i}`}
                onMouseDown={() => selectItem(place)}
                onMouseEnter={() => setActiveIndex(i)}
                className={`px-4 py-3 cursor-pointer border-b border-[#E5E5E5] last:border-b-0 transition-colors ${
                  i === activeIndex ? 'bg-[#F7F7F7]' : 'hover:bg-[#F7F7F7]'
                }`}
              >
                <p className="text-[#0A0A0A] font-serif text-sm">{name}</p>
                {sub && (
                  <p className="font-mono text-[10px] tracking-wider uppercase text-[#6B6B6B] mt-0.5">{sub}</p>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
