import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { calculateTransits, findTransitAspects } from '@/lib/astrology'
import type { NatalChartData } from '@/lib/astrology'
import { generateDailyBriefing } from '@/lib/ai'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyRow = Record<string, any>

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ userId: string }> },
) {
  const { userId } = await params
  const today = new Date().toISOString().split('T')[0]

  try {
    const supabase = await createClient()

    // Check cache
    const { data: existing } = await supabase
      .from('daily_readings')
      .select('*')
      .eq('user_id', userId)
      .eq('date', today)
      .single()

    if (existing) {
      return NextResponse.json({
        atAGlance: existing.at_a_glance,
        dos: JSON.parse(existing.dos),
        donts: JSON.parse(existing.donts),
        pressurePoints: JSON.parse(existing.pressure_points_json),
        transitNotes: JSON.parse(existing.transit_notes),
        cached: true,
      })
    }

    // Get profile + natal chart
    const { data: profile } = await supabase
      .from('profiles')
      .select('name, reading_tone, natal_charts(*)')
      .eq('id', userId)
      .single()

    if (!profile?.natal_charts) {
      return NextResponse.json({ error: 'Natal chart not found' }, { status: 404 })
    }

    const nc = profile.natal_charts as AnyRow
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

    const transits = await calculateTransits()
    const transitAspects = findTransitAspects(transits, natalData)

    const transitSummary = transitAspects
      .slice(0, 5)
      .map((a) => `${a.transitPlanet} ${a.aspect} natal ${a.natalPlanet} (orb: ${a.orb}°)`)
      .join(', ')

    const briefing = await generateDailyBriefing({
      name: profile.name,
      sunSign: nc.sun_sign,
      moonSign: nc.moon_sign,
      risingSign: nc.rising_sign,
      transits: transitSummary || `Transit Sun in ${transits.Sun?.sign}, Moon in ${transits.Moon?.sign}`,
      tone: profile.reading_tone || 'classic',
    })

    // Cache it
    await supabase.from('daily_readings').insert({
      user_id: userId,
      date: today,
      at_a_glance: briefing.atAGlance,
      dos: JSON.stringify(briefing.dos),
      donts: JSON.stringify(briefing.donts),
      pressure_points_json: JSON.stringify(briefing.pressurePoints),
      transit_notes: JSON.stringify(briefing.transitNotes),
    })

    return NextResponse.json({ ...briefing, cached: false })
  } catch (err) {
    console.error('Daily reading error:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 },
    )
  }
}
