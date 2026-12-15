import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { geocodeCity } from '@/lib/geocode'
import { calculateNatalChart } from '@/lib/astrology'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, birthDate, birthTime, birthCity } = body

    if (!name || !birthDate || !birthTime || !birthCity) {
      return NextResponse.json({ error: 'All fields required' }, { status: 400 })
    }

    const geo = await geocodeCity(birthCity)
    if (!geo) {
      return NextResponse.json({ error: `Could not find location: ${birthCity}` }, { status: 400 })
    }

    const user = await prisma.user.create({
      data: {
        name,
        birthDate,
        birthTime,
        birthCity,
        birthLat: geo.lat,
        birthLng: geo.lng,
        timezone: geo.timezone,
      },
    })

    const chart = await calculateNatalChart(birthDate, birthTime, geo.lat, geo.lng)

    await prisma.natalChart.create({
      data: {
        userId: user.id,
        sunSign: chart.sun.sign,
        sunDegree: chart.sun.degree,
        moonSign: chart.moon.sign,
        moonDegree: chart.moon.degree,
        risingSign: chart.rising.sign,
        risingDegree: chart.rising.degree,
        mercurySign: chart.mercury.sign,
        mercuryDegree: chart.mercury.degree,
        venusSign: chart.venus.sign,
        venusDegree: chart.venus.degree,
        marsSign: chart.mars.sign,
        marsDegree: chart.mars.degree,
        jupiterSign: chart.jupiter.sign,
        jupiterDegree: chart.jupiter.degree,
        saturnSign: chart.saturn.sign,
        saturnDegree: chart.saturn.degree,
        uranusSign: chart.uranus.sign,
        uranusDegree: chart.uranus.degree,
        neptuneSign: chart.neptune.sign,
        neptuneDegree: chart.neptune.degree,
        plutoSign: chart.pluto.sign,
        plutoDegree: chart.pluto.degree,
        housesJson: JSON.stringify(chart.houses),
        aspectsJson: JSON.stringify(chart.aspects),
      },
    })

    return NextResponse.json({ id: user.id, name: user.name })
  } catch (err) {
    console.error('Error creating user:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 },
    )
  }
}
