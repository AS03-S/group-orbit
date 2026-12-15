export type PlanetData = {
  sign: string
  degree: number
  retrograde?: boolean
}

export type HouseCusp = {
  house: number
  sign: string
  degree: number
}

export type Aspect = {
  planet1: string
  planet2: string
  aspect: string
  orb: number
}

export type NatalChartData = {
  sun: PlanetData
  moon: PlanetData
  rising: PlanetData
  mercury: PlanetData
  venus: PlanetData
  mars: PlanetData
  jupiter: PlanetData
  saturn: PlanetData
  uranus: PlanetData
  neptune: PlanetData
  pluto: PlanetData
  houses: HouseCusp[]
  aspects: Aspect[]
}

export const SIGNS = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
]

export function eclipticToSign(degrees: number): { sign: string; degree: number } {
  const normalized = ((degrees % 360) + 360) % 360
  const signIndex = Math.floor(normalized / 30)
  const degree = normalized % 30
  return { sign: SIGNS[signIndex], degree: parseFloat(degree.toFixed(2)) }
}

function buildHoroscope(year: number, month: number, day: number, hour: number, minute: number, lat: number, lng: number) {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { Origin, Horoscope } = require('circular-natal-horoscope-js')
  const origin = new Origin({ year, month: month - 1, date: day, hour, minute, latitude: lat, longitude: lng })
  return new Horoscope({
    origin,
    houseSystem: 'placidus',
    zodiac: 'tropical',
    aspectPoints: ['bodies'],
    aspectWithPoints: ['bodies'],
    aspectTypes: ['major'],
    customOrbs: {},
    language: 'en',
  })
}

export async function calculateNatalChart(
  birthDate: string,
  birthTime: string,
  lat: number,
  lng: number,
): Promise<NatalChartData> {
  const [year, month, day] = birthDate.split('-').map(Number)
  const [hour, minute] = birthTime.split(':').map(Number)

  const horoscope = buildHoroscope(year, month, day, hour, minute, lat, lng)

  function extractPlanet(key: string): PlanetData {
    const p = horoscope.CelestialBodies?.[key]
    if (!p) return { sign: 'Unknown', degree: 0 }
    const { sign, degree } = eclipticToSign(p.ChartPosition.Ecliptic.DecimalDegrees)
    return { sign, degree, retrograde: p.isRetrograde ?? false }
  }

  function extractAscendant(): PlanetData {
    const asc = horoscope._ascendant
    if (!asc) return { sign: 'Unknown', degree: 0 }
    const { sign, degree } = eclipticToSign(asc.ChartPosition.Ecliptic.DecimalDegrees)
    return { sign, degree }
  }

  function extractHouses(): HouseCusp[] {
    return (horoscope._houses || []).map((h: { id: number; ChartPosition: { StartPosition: { Ecliptic: { DecimalDegrees: number } } } }, i: number) => {
      const { sign, degree } = eclipticToSign(h.ChartPosition.StartPosition.Ecliptic.DecimalDegrees)
      return { house: i + 1, sign, degree }
    })
  }

  function extractAspects(): Aspect[] {
    const all = horoscope._aspects?.all || []
    return all.map((a: { point1Key: string; point2Key: string; aspectKey: string; orb: number }) => ({
      planet1: a.point1Key,
      planet2: a.point2Key,
      aspect: a.aspectKey,
      orb: parseFloat((a.orb ?? 0).toFixed(2)),
    }))
  }

  return {
    sun: extractPlanet('sun'),
    moon: extractPlanet('moon'),
    rising: extractAscendant(),
    mercury: extractPlanet('mercury'),
    venus: extractPlanet('venus'),
    mars: extractPlanet('mars'),
    jupiter: extractPlanet('jupiter'),
    saturn: extractPlanet('saturn'),
    uranus: extractPlanet('uranus'),
    neptune: extractPlanet('neptune'),
    pluto: extractPlanet('pluto'),
    houses: extractHouses(),
    aspects: extractAspects(),
  }
}

export async function calculateTransits(): Promise<Record<string, PlanetData>> {
  const now = new Date()
  const horoscope = buildHoroscope(
    now.getFullYear(), now.getMonth() + 1, now.getDate(),
    now.getHours(), now.getMinutes(), 0, 0,
  )

  const result: Record<string, PlanetData> = {}
  for (const key of ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto']) {
    const p = horoscope.CelestialBodies?.[key]
    if (p) {
      const { sign, degree } = eclipticToSign(p.ChartPosition.Ecliptic.DecimalDegrees)
      // Capitalize key for display (Sun, Moon, etc.)
      const displayKey = key.charAt(0).toUpperCase() + key.slice(1)
      result[displayKey] = { sign, degree, retrograde: p.isRetrograde ?? false }
    }
  }
  return result
}

export function findTransitAspects(
  transits: Record<string, PlanetData>,
  natal: NatalChartData,
): Array<{ transitPlanet: string; natalPlanet: string; aspect: string; orb: number }> {
  const results = []
  const natalPlanets: Record<string, PlanetData> = {
    Sun: natal.sun, Moon: natal.moon, Mercury: natal.mercury,
    Venus: natal.venus, Mars: natal.mars, Jupiter: natal.jupiter,
    Saturn: natal.saturn, Uranus: natal.uranus, Neptune: natal.neptune, Pluto: natal.pluto,
  }

  const ASPECTS = [
    { name: 'conjunction', angle: 0, orb: 5 },
    { name: 'opposition', angle: 180, orb: 5 },
    { name: 'trine', angle: 120, orb: 4 },
    { name: 'square', angle: 90, orb: 4 },
    { name: 'sextile', angle: 60, orb: 3 },
  ]

  for (const [tp, tData] of Object.entries(transits)) {
    const tDeg = (tData.degree + SIGNS.indexOf(tData.sign) * 30 + 360) % 360
    for (const [np, nData] of Object.entries(natalPlanets)) {
      const nDeg = (nData.degree + SIGNS.indexOf(nData.sign) * 30 + 360) % 360
      let diff = Math.abs(tDeg - nDeg)
      if (diff > 180) diff = 360 - diff
      for (const { name, angle, orb } of ASPECTS) {
        const orbDiff = Math.abs(diff - angle)
        if (orbDiff <= orb) {
          results.push({ transitPlanet: tp, natalPlanet: np, aspect: name, orb: parseFloat(orbDiff.toFixed(2)) })
        }
      }
    }
  }

  return results.sort((a, b) => a.orb - b.orb).slice(0, 8)
}

export function calculateSynastry(
  chart1: NatalChartData,
  chart2: NatalChartData,
): Array<{ planet1: string; planet2: string; aspect: string; orb: number; meaning: string }> {
  const planets1: Record<string, PlanetData> = {
    Sun: chart1.sun, Moon: chart1.moon, Rising: chart1.rising,
    Mercury: chart1.mercury, Venus: chart1.venus, Mars: chart1.mars, Jupiter: chart1.jupiter,
  }
  const planets2: Record<string, PlanetData> = {
    Sun: chart2.sun, Moon: chart2.moon, Rising: chart2.rising,
    Mercury: chart2.mercury, Venus: chart2.venus, Mars: chart2.mars, Jupiter: chart2.jupiter,
  }

  const ASPECTS = [
    { name: 'conjunction', angle: 0, orb: 7, meaning: 'intensification' },
    { name: 'opposition', angle: 180, orb: 7, meaning: 'magnetic tension' },
    { name: 'trine', angle: 120, orb: 6, meaning: 'natural flow' },
    { name: 'square', angle: 90, orb: 6, meaning: 'productive friction' },
    { name: 'sextile', angle: 60, orb: 4, meaning: 'easy collaboration' },
  ]

  const results = []

  for (const [p1name, p1data] of Object.entries(planets1)) {
    const deg1 = (p1data.degree + SIGNS.indexOf(p1data.sign) * 30 + 360) % 360
    for (const [p2name, p2data] of Object.entries(planets2)) {
      const deg2 = (p2data.degree + SIGNS.indexOf(p2data.sign) * 30 + 360) % 360
      let diff = Math.abs(deg1 - deg2)
      if (diff > 180) diff = 360 - diff
      for (const { name, angle, orb, meaning } of ASPECTS) {
        const orbDiff = Math.abs(diff - angle)
        if (orbDiff <= orb) {
          results.push({ planet1: p1name, planet2: p2name, aspect: name, orb: parseFloat(orbDiff.toFixed(2)), meaning })
        }
      }
    }
  }

  return results.sort((a, b) => a.orb - b.orb)
}
