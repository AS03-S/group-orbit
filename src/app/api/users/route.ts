import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { geocodeCity } from '@/lib/geocode'
import { calculateNatalChart } from '@/lib/astrology'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { name, birthDate, birthTime, birthCity } = body

    if (!name || !birthDate || !birthTime || !birthCity) {
      return NextResponse.json({ error: 'All fields required' }, { status: 400 })
    }

    const geo = await geocodeCity(birthCity)
    if (!geo) {
      return NextResponse.json({ error: `Could not find location: ${birthCity}` }, { status: 400 })
    }

    // Create profile linked to auth user
    const { error: profileError } = await supabase.from('profiles').insert({
      id: user.id,
      name,
      birth_date: birthDate,
      birth_time: birthTime,
      birth_city: birthCity,
      birth_lat: geo.lat,
      birth_lng: geo.lng,
      timezone: geo.timezone,
    })

    if (profileError) {
      return NextResponse.json({ error: profileError.message }, { status: 500 })
    }

    // Calculate natal chart
    const chart = await calculateNatalChart(birthDate, birthTime, geo.lat, geo.lng)

    // Save natal chart
    const { error: chartError } = await supabase.from('natal_charts').insert({
      user_id: user.id,
      sun_sign: chart.sun.sign,
      sun_degree: chart.sun.degree,
      moon_sign: chart.moon.sign,
      moon_degree: chart.moon.degree,
      rising_sign: chart.rising.sign,
      rising_degree: chart.rising.degree,
      mercury_sign: chart.mercury.sign,
      mercury_degree: chart.mercury.degree,
      venus_sign: chart.venus.sign,
      venus_degree: chart.venus.degree,
      mars_sign: chart.mars.sign,
      mars_degree: chart.mars.degree,
      jupiter_sign: chart.jupiter.sign,
      jupiter_degree: chart.jupiter.degree,
      saturn_sign: chart.saturn.sign,
      saturn_degree: chart.saturn.degree,
      uranus_sign: chart.uranus.sign,
      uranus_degree: chart.uranus.degree,
      neptune_sign: chart.neptune.sign,
      neptune_degree: chart.neptune.degree,
      pluto_sign: chart.pluto.sign,
      pluto_degree: chart.pluto.degree,
      houses_json: JSON.stringify(chart.houses),
      aspects_json: JSON.stringify(chart.aspects),
    })

    if (chartError) {
      return NextResponse.json({ error: chartError.message }, { status: 500 })
    }

    return NextResponse.json({ id: user.id, name })
  } catch (err) {
    console.error('Error creating user:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 },
    )
  }
}
