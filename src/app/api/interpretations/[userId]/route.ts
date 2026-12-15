import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generatePlacementInterpretation } from '@/lib/ai'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyRow = Record<string, any>

const SIGNS = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
]

function findHouse(
  planetDegree: number,
  planetSign: string,
  houses: { house: number; sign: string; degree: number }[],
): number {
  const absD = (SIGNS.indexOf(planetSign) * 30 + planetDegree + 360) % 360

  // Sort houses by absolute degree
  const sorted = houses
    .map((h) => ({
      house: h.house,
      abs: (SIGNS.indexOf(h.sign) * 30 + h.degree + 360) % 360,
    }))
    .sort((a, b) => a.abs - b.abs)

  // Find which house the planet falls in
  for (let i = sorted.length - 1; i >= 0; i--) {
    if (absD >= sorted[i].abs) return sorted[i].house
  }
  // Wrap around — planet is before the first cusp, so it's in the last house
  return sorted[sorted.length - 1].house
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string }> },
) {
  const { userId } = await params
  const planet = req.nextUrl.searchParams.get('planet')
  if (!planet) {
    return NextResponse.json({ error: 'planet param required' }, { status: 400 })
  }

  try {
    const supabase = await createClient()

    // Check cache
    const { data: cached } = await supabase
      .from('placement_interpretations')
      .select('interpretation_json')
      .eq('user_id', userId)
      .eq('planet', planet)
      .single()

    if (cached) {
      return NextResponse.json(JSON.parse(cached.interpretation_json))
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('name, reading_tone, natal_charts(*)')
      .eq('id', userId)
      .single()

    if (!profile?.natal_charts) {
      return NextResponse.json({ error: 'Chart not found' }, { status: 404 })
    }

    const nc = profile.natal_charts as AnyRow
    const houses = JSON.parse(nc.houses_json)

    const signKey = `${planet.toLowerCase()}_sign`
    const degreeKey = `${planet.toLowerCase()}_degree`
    // Handle "Rising" -> use rising_sign/rising_degree
    const sign = nc[signKey] || nc.rising_sign
    const degree = nc[degreeKey] ?? nc.rising_degree ?? 0

    const house = planet === 'Rising' ? 1 : findHouse(degree, sign, houses)

    const interp = await generatePlacementInterpretation({
      name: profile.name,
      planet,
      sign,
      degree,
      house,
      tone: profile.reading_tone || 'classic',
    })

    await supabase.from('placement_interpretations').insert({
      user_id: userId,
      planet,
      interpretation_json: JSON.stringify(interp),
    })

    return NextResponse.json(interp)
  } catch (err) {
    console.error('Interpretation error:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 },
    )
  }
}
