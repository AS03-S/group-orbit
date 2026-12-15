import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { calculateNatalChart } from '@/lib/astrology'

export async function PUT(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { name, birthDate, birthTime, birthCity, birthLat, birthLng, readingTone } = body

    // Build the profile update object with only provided fields
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const profileUpdate: Record<string, any> = {}
    if (name !== undefined) profileUpdate.name = name
    if (birthDate !== undefined) profileUpdate.birth_date = birthDate
    if (birthTime !== undefined) profileUpdate.birth_time = birthTime
    if (birthCity !== undefined) profileUpdate.birth_city = birthCity
    if (birthLat !== undefined) profileUpdate.birth_lat = birthLat
    if (birthLng !== undefined) profileUpdate.birth_lng = birthLng
    if (readingTone !== undefined) profileUpdate.reading_tone = readingTone

    if (Object.keys(profileUpdate).length === 0) {
      return NextResponse.json({ error: 'No fields to update' }, { status: 400 })
    }

    // Update the profile
    const { error: profileError } = await supabase
      .from('profiles')
      .update(profileUpdate)
      .eq('id', user.id)

    if (profileError) {
      return NextResponse.json({ error: profileError.message }, { status: 500 })
    }

    // If birth details changed, recalculate the natal chart
    const birthChanged = birthDate !== undefined || birthTime !== undefined ||
      birthLat !== undefined || birthLng !== undefined

    if (birthChanged) {
      // Fetch current profile to get all birth fields (in case only some were updated)
      const { data: currentProfile } = await supabase
        .from('profiles')
        .select('birth_date, birth_time, birth_lat, birth_lng')
        .eq('id', user.id)
        .single()

      if (currentProfile) {
        const chart = await calculateNatalChart(
          currentProfile.birth_date,
          currentProfile.birth_time,
          currentProfile.birth_lat,
          currentProfile.birth_lng,
        )

        // Upsert the natal chart
        const { error: chartError } = await supabase
          .from('natal_charts')
          .upsert({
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
          }, { onConflict: 'user_id' })

        if (chartError) {
          console.error('Chart update error:', chartError)
        }

        // Clear stale cached data
        await supabase.from('daily_readings').delete().eq('user_id', user.id)
        await supabase.from('placement_interpretations').delete().eq('user_id', user.id)
      }
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Settings update error:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 },
    )
  }
}
