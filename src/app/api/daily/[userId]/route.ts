import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { calculateTransits, findTransitAspects } from '@/lib/astrology'
import type { NatalChartData } from '@/lib/astrology'
import { generateDailyBriefing } from '@/lib/ai'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ userId: string }> },
) {
  const { userId } = await params
  const today = new Date().toISOString().split('T')[0]

  try {
    const existing = await prisma.dailyReading.findUnique({
      where: { userId_date: { userId, date: today } },
    })
    if (existing) {
      return NextResponse.json({
        vibeCheck: existing.vibeCheck,
        dos: JSON.parse(existing.dos),
        donts: JSON.parse(existing.donts),
        brutalRoast: existing.brutalRoast,
        transitNotes: JSON.parse(existing.transitNotes),
        cached: true,
      })
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { natalChart: true },
    })

    if (!user?.natalChart) {
      return NextResponse.json({ error: 'Natal chart not found' }, { status: 404 })
    }

    const nc = user.natalChart
    const natalData: NatalChartData = {
      sun: { sign: nc.sunSign, degree: nc.sunDegree },
      moon: { sign: nc.moonSign, degree: nc.moonDegree },
      rising: { sign: nc.risingSign, degree: nc.risingDegree },
      mercury: { sign: nc.mercurySign, degree: nc.mercuryDegree },
      venus: { sign: nc.venusSign, degree: nc.venusDegree },
      mars: { sign: nc.marsSign, degree: nc.marsDegree },
      jupiter: { sign: nc.jupiterSign, degree: nc.jupiterDegree },
      saturn: { sign: nc.saturnSign, degree: nc.saturnDegree },
      uranus: { sign: nc.uranusSign, degree: nc.uranusDegree },
      neptune: { sign: nc.neptuneSign, degree: nc.neptuneDegree },
      pluto: { sign: nc.plutoSign, degree: nc.plutoDegree },
      houses: JSON.parse(nc.housesJson),
      aspects: JSON.parse(nc.aspectsJson),
    }

    const transits = await calculateTransits()
    const transitAspects = findTransitAspects(transits, natalData)

    const transitSummary = transitAspects
      .slice(0, 5)
      .map((a) => `${a.transitPlanet} ${a.aspect} natal ${a.natalPlanet} (orb: ${a.orb}°)`)
      .join(', ')

    const briefing = await generateDailyBriefing({
      name: user.name,
      sunSign: nc.sunSign,
      moonSign: nc.moonSign,
      risingSign: nc.risingSign,
      transits: transitSummary || `Transit Sun in ${transits.Sun?.sign}, Moon in ${transits.Moon?.sign}`,
    })

    await prisma.dailyReading.create({
      data: {
        userId,
        date: today,
        vibeCheck: briefing.vibeCheck,
        dos: JSON.stringify(briefing.dos),
        donts: JSON.stringify(briefing.donts),
        brutalRoast: briefing.brutalRoast,
        transitNotes: JSON.stringify(briefing.transitNotes),
      },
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
