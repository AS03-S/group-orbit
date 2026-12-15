'use client'

import { useState, useCallback } from 'react'

type Planet = { label: string; sign: string; degree: number }
type House = { house: number; sign: string; degree: number }
type Aspect = { planet1: string; planet2: string; aspect: string; orb: number }

type Interpretation = {
  planetInSign: string
  planetInHouse: string
}

const SIGNS = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
]

const SIGN_GLYPHS: Record<string, string> = {
  Aries: '\u2648', Taurus: '\u2649', Gemini: '\u264A', Cancer: '\u264B',
  Leo: '\u264C', Virgo: '\u264D', Libra: '\u264E', Scorpio: '\u264F',
  Sagittarius: '\u2650', Capricorn: '\u2651', Aquarius: '\u2652', Pisces: '\u2653',
}

function NatalWheel({ planets, houses }: { planets: Planet[]; houses: House[] }) {
  const cx = 150
  const cy = 150
  const outerR = 140
  const midR = 115
  const innerR = 90
  const planetR = 100

  function degToRad(deg: number) {
    return ((deg - 90) * Math.PI) / 180
  }

  function pointOnCircle(angle: number, r: number) {
    const rad = degToRad(angle)
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
  }

  // Absolute ecliptic degree for a planet
  function absDeg(sign: string, degree: number) {
    return (SIGNS.indexOf(sign) * 30 + degree + 360) % 360
  }

  // House 1 cusp = Ascendant defines chart rotation
  const ascDeg = houses.length > 0 ? absDeg(houses[0].sign, houses[0].degree) : 0

  // Convert ecliptic degree to chart angle (Ascendant at left = 180)
  function chartAngle(eclipticDeg: number) {
    return (180 - (eclipticDeg - ascDeg) + 360) % 360
  }

  return (
    <svg viewBox="0 0 300 300" className="w-full max-w-[300px] mx-auto">
      {/* Outer ring */}
      <circle cx={cx} cy={cy} r={outerR} fill="none" stroke="#E5E5E5" strokeWidth={1} />
      <circle cx={cx} cy={cy} r={midR} fill="none" stroke="#E5E5E5" strokeWidth={1} />
      <circle cx={cx} cy={cy} r={innerR} fill="none" stroke="#E5E5E5" strokeWidth={0.5} />

      {/* Zodiac segments */}
      {SIGNS.map((sign, i) => {
        const startDeg = chartAngle(i * 30)
        const midDegree = chartAngle(i * 30 + 15)
        const p1 = pointOnCircle(startDeg, midR)
        const p2 = pointOnCircle(startDeg, outerR)
        const labelPos = pointOnCircle(midDegree, (outerR + midR) / 2)

        return (
          <g key={sign}>
            <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#E5E5E5" strokeWidth={0.5} />
            <text
              x={labelPos.x}
              y={labelPos.y}
              textAnchor="middle"
              dominantBaseline="central"
              className="text-[9px]"
              fill="#6B6B6B"
            >
              {SIGN_GLYPHS[sign]}
            </text>
          </g>
        )
      })}

      {/* House cusps */}
      {houses.map((h) => {
        const angle = chartAngle(absDeg(h.sign, h.degree))
        const p1 = pointOnCircle(angle, 20)
        const p2 = pointOnCircle(angle, innerR)
        return (
          <line
            key={h.house}
            x1={p1.x}
            y1={p1.y}
            x2={p2.x}
            y2={p2.y}
            stroke="#E5E5E5"
            strokeWidth={h.house === 1 || h.house === 10 ? 1 : 0.5}
          />
        )
      })}

      {/* Planet positions */}
      {planets.map((p) => {
        const angle = chartAngle(absDeg(p.sign, p.degree))
        const pos = pointOnCircle(angle, planetR)
        return (
          <g key={p.label}>
            <circle cx={pos.x} cy={pos.y} r={3} fill="#0A0A0A" />
            <text
              x={pos.x}
              y={pos.y - 7}
              textAnchor="middle"
              className="text-[7px] font-mono"
              fill="#0A0A0A"
            >
              {p.label.slice(0, 2)}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function PlacementRow({
  planet,
  userId,
  cache,
  onCache,
}: {
  planet: Planet
  userId: string
  cache: Interpretation | undefined
  onCache: (interp: Interpretation) => void
}) {
  const [expanded, setExpanded] = useState(false)
  const [loading, setLoading] = useState(false)
  const [interp, setInterp] = useState<Interpretation | null>(cache ?? null)

  const handleExpand = useCallback(() => {
    if (expanded) {
      setExpanded(false)
      return
    }
    setExpanded(true)
    if (interp) return

    setLoading(true)
    fetch(`/api/interpretations/${userId}?planet=${encodeURIComponent(planet.label)}`)
      .then((r) => {
        if (!r.ok) throw new Error()
        return r.json()
      })
      .then((data: Interpretation) => {
        setInterp(data)
        onCache(data)
      })
      .catch(() => {
        setInterp({
          planetInSign: 'Interpretation unavailable.',
          planetInHouse: '',
        })
      })
      .finally(() => setLoading(false))
  }, [expanded, interp, userId, planet.label, onCache])

  return (
    <div className="border-b border-[#E5E5E5]">
      <button
        onClick={handleExpand}
        className="w-full flex items-center justify-between py-4 text-left"
      >
        <div className="flex items-center gap-4">
          <span className="font-mono text-xs tracking-widest uppercase w-20 text-[#6B6B6B]">
            {planet.label}
          </span>
          <span className="font-serif text-[#0A0A0A]">
            {SIGN_GLYPHS[planet.sign]} {planet.sign}
          </span>
        </div>
        <span className="font-mono text-xs text-[#6B6B6B]">
          {planet.degree.toFixed(1)}&deg;
        </span>
      </button>

      {expanded && (
        <div className="pb-4 pl-24 pr-4">
          {loading && (
            <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] animate-pulse">
              Interpreting...
            </p>
          )}
          {interp && !loading && (
            <div className="space-y-3">
              <div>
                <p className="font-mono text-[10px] tracking-widest uppercase text-[#6B6B6B] mb-1">
                  {planet.label} in {planet.sign}
                </p>
                <p className="text-sm text-[#0A0A0A] leading-relaxed">
                  {interp.planetInSign}
                </p>
              </div>
              {interp.planetInHouse && (
                <div>
                  <p className="font-mono text-[10px] tracking-widest uppercase text-[#6B6B6B] mb-1">
                    House placement
                  </p>
                  <p className="text-sm text-[#0A0A0A] leading-relaxed">
                    {interp.planetInHouse}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function YouContent({
  userId,
  name,
  planets,
  houses,
  aspects,
}: {
  userId: string
  name: string
  planets: Planet[]
  houses: House[]
  aspects: Aspect[]
}) {
  const [interpCache, setInterpCache] = useState<Record<string, Interpretation>>({})

  const handleCache = useCallback((planet: string, interp: Interpretation) => {
    setInterpCache((prev) => ({ ...prev, [planet]: interp }))
  }, [])

  const topAspects = aspects.slice(0, 10)

  return (
    <div className="max-w-lg mx-auto px-6 pt-12">
      {/* Header */}
      <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-1">
        Your Chart
      </p>
      <h1 className="font-serif text-3xl text-[#0A0A0A] mb-8">{name}</h1>

      {/* Natal Wheel */}
      <div className="mb-10">
        <NatalWheel planets={planets} houses={houses} />
      </div>

      {/* Placements Table */}
      <div className="mb-10">
        <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-4">
          Placements
        </p>
        <div>
          {planets.map((p) => (
            <PlacementRow
              key={p.label}
              planet={p}
              userId={userId}
              cache={interpCache[p.label]}
              onCache={(interp) => handleCache(p.label, interp)}
            />
          ))}
        </div>
      </div>

      {/* Houses Grid */}
      <div className="mb-10">
        <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-4">
          Houses
        </p>
        <div className="grid grid-cols-2 gap-3">
          {houses.map((h) => (
            <div key={h.house} className="border border-[#E5E5E5] p-3">
              <span className="font-mono text-xs text-[#6B6B6B]">House {h.house}</span>
              <p className="font-serif text-sm text-[#0A0A0A] mt-1">
                {SIGN_GLYPHS[h.sign]} {h.sign} {h.degree.toFixed(1)}&deg;
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Aspects */}
      {topAspects.length > 0 && (
        <div className="mb-10">
          <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-4">
            Key Aspects
          </p>
          <div className="space-y-2">
            {topAspects.map((a, i) => (
              <div
                key={i}
                className="flex items-center justify-between py-2 border-b border-[#E5E5E5]"
              >
                <span className="text-sm text-[#0A0A0A]">
                  {a.planet1} {a.aspect} {a.planet2}
                </span>
                <span className="font-mono text-xs text-[#6B6B6B]">
                  {a.orb}&deg; orb
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
