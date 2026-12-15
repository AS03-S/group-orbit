import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { calculateSynastry, calculateTransits } from '@/lib/astrology'
import type { NatalChartData } from '@/lib/astrology'
import { generateCompatibilityReport } from '@/lib/ai'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyRow = Record<string, any>

function toNatalData(nc: AnyRow): NatalChartData {
  return {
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
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { userId1, userId2, mode = 'romantic' } = await req.json()

    // Check cache in compatibility_reports
    const { data: cached } = await supabase
      .from('compatibility_reports')
      .select('report_json')
      .or(`and(user1_id.eq.${userId1},user2_id.eq.${userId2}),and(user1_id.eq.${userId2},user2_id.eq.${userId1})`)
      .eq('mode', mode)
      .limit(1)
      .maybeSingle()

    if (cached) {
      return NextResponse.json({ report: JSON.parse(cached.report_json), cached: true })
    }

    const [{ data: p1 }, { data: p2 }] = await Promise.all([
      supabase.from('profiles').select('name, reading_tone, natal_charts(*)').eq('id', userId1).single(),
      supabase.from('profiles').select('name, reading_tone, natal_charts(*)').eq('id', userId2).single(),
    ])

    if (!p1?.natal_charts || !p2?.natal_charts) {
      return NextResponse.json({ error: 'Charts not found' }, { status: 404 })
    }

    const nc1 = p1.natal_charts as AnyRow
    const nc2 = p2.natal_charts as AnyRow
    const chart1 = toNatalData(nc1)
    const chart2 = toNatalData(nc2)

    const synastrySummary = calculateSynastry(chart1, chart2)
      .slice(0, 6)
      .map((a) => `${p1.name}'s ${a.planet1} ${a.aspect} ${p2.name}'s ${a.planet2}`)
      .join('; ')

    const transits = await calculateTransits()
    const transitSummary = `Sun in ${transits.Sun?.sign}, Moon in ${transits.Moon?.sign}, Venus in ${transits.Venus?.sign}, Mars in ${transits.Mars?.sign}`

    const report = await generateCompatibilityReport({
      mode: mode as 'romantic' | 'friendship' | 'coworker',
      person1Name: p1.name,
      person1Big3: `Sun ${nc1.sun_sign}, Moon ${nc1.moon_sign}, Rising ${nc1.rising_sign}`,
      person2Name: p2.name,
      person2Big3: `Sun ${nc2.sun_sign}, Moon ${nc2.moon_sign}, Rising ${nc2.rising_sign}`,
      synastrySummary: synastrySummary || 'minimal aspects found',
      todayTransits: transitSummary,
      tone: p1.reading_tone || 'classic',
    })

    // Cache it
    await supabase.from('compatibility_reports').insert({
      user1_id: userId1,
      user2_id: userId2,
      mode,
      report_json: JSON.stringify(report),
    })

    return NextResponse.json({ report, cached: false })
  } catch (err) {
    console.error('Compatibility error:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 },
    )
  }
}
