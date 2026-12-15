import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { calculateTransits, findTransitAspects } from '@/lib/astrology'
import type { NatalChartData } from '@/lib/astrology'
import { generateTransitRadar } from '@/lib/ai'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyRow = Record<string, any>

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, name, reading_tone, natal_charts(sun_sign, sun_degree, moon_sign, moon_degree, rising_sign, rising_degree, mercury_sign, mercury_degree, venus_sign, venus_degree, mars_sign, mars_degree, jupiter_sign, jupiter_degree, saturn_sign, saturn_degree, uranus_sign, uranus_degree, neptune_sign, neptune_degree, pluto_sign, pluto_degree, houses_json, aspects_json)')

    if (!profiles || profiles.length === 0) {
      return NextResponse.json({ mainCharacter: null, highlights: [] })
    }

    const transits = await calculateTransits()

    const profilesWithTransits = profiles
      .filter((p) => p.natal_charts)
      .map((p) => {
        const nc = p.natal_charts as AnyRow
        const natalData: NatalChartData = {
          sun: { sign: nc.sun_sign, degree: nc.sun_degree },
          moon: { sign: nc.moon_sign, degree: nc.moon_degree },
          rising: { sign: nc.rising_sign, degree: nc.rising_degree },
          mercury: { sign: nc.mercury_sign, degree: nc.mercury_degree },
          venus: { sign: nc.venus_sign, degree: nc.venus_degree },
          mars: { sign: nc.mars_sign, degree: nc.mars_degree },
          jupiter: { sign: nc.jupiter_sign, degree: nc.jupiter_degree },
          saturn: { sign: nc.saturn_sign, degree: nc.saturn_degree },
          uranus: { sign: nc.uranus_sign, degree: nc.uranus_degree },
          neptune: { sign: nc.neptune_sign, degree: nc.neptune_degree },
          pluto: { sign: nc.pluto_sign, degree: nc.pluto_degree },
          houses: JSON.parse(nc.houses_json),
          aspects: JSON.parse(nc.aspects_json),
        }
        const aspects = findTransitAspects(transits, natalData)
        const topTransit = aspects[0]
          ? `${aspects[0].transitPlanet} ${aspects[0].aspect} natal ${aspects[0].natalPlanet}`
          : `Transit Sun in ${transits.Sun?.sign}`

        return {
          userId: p.id,
          name: p.name,
          sunSign: nc.sun_sign,
          moonSign: nc.moon_sign,
          risingSign: nc.rising_sign,
          topTransit,
        }
      })

    if (profilesWithTransits.length === 0) {
      return NextResponse.json({ mainCharacter: null, highlights: [] })
    }

    const result = await generateTransitRadar({ profiles: profilesWithTransits })
    return NextResponse.json(result)
  } catch (err) {
    console.error('Transit radar error:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 },
    )
  }
}
