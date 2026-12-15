import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { calculateSynastry, calculateTransits } from '@/lib/astrology'
import type { NatalChartData } from '@/lib/astrology'
import { generateCompatibilityReport } from '@/lib/ai'

export async function POST(req: NextRequest) {
  try {
    const { userId1, userId2 } = await req.json()
    const today = new Date().toISOString().split('T')[0]

    const existing = await prisma.friendCheckIn.findFirst({
      where: {
        OR: [
          { fromUserId: userId1, toUserId: userId2, date: today },
          { fromUserId: userId2, toUserId: userId1, date: today },
        ],
      },
    })

    if (existing) {
      return NextResponse.json({
        report: JSON.parse(existing.compatibilityReport),
        summary: existing.synastrySummary,
        cached: true,
      })
    }

    const [user1, user2] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId1 }, include: { natalChart: true } }),
      prisma.user.findUnique({ where: { id: userId2 }, include: { natalChart: true } }),
    ])

    if (!user1?.natalChart || !user2?.natalChart) {
      return NextResponse.json({ error: 'One or both charts not found' }, { status: 404 })
    }

    function toNatalData(nc: NonNullable<typeof user1.natalChart>): NatalChartData {
      return {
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
    }

    const chart1 = toNatalData(user1.natalChart)
    const chart2 = toNatalData(user2.natalChart)

    const synastrySummary = calculateSynastry(chart1, chart2)
      .slice(0, 6)
      .map((a) => `${user1.name}'s ${a.planet1} ${a.aspect} ${user2.name}'s ${a.planet2}`)
      .join('; ')

    const transits = await calculateTransits()
    const transitSummary = `Sun in ${transits.Sun?.sign}, Moon in ${transits.Moon?.sign}, Venus in ${transits.Venus?.sign}, Mars in ${transits.Mars?.sign}`

    const report = await generateCompatibilityReport({
      person1Name: user1.name,
      person1Big3: `Sun ${user1.natalChart.sunSign}, Moon ${user1.natalChart.moonSign}, Rising ${user1.natalChart.risingSign}`,
      person2Name: user2.name,
      person2Big3: `Sun ${user2.natalChart.sunSign}, Moon ${user2.natalChart.moonSign}, Rising ${user2.natalChart.risingSign}`,
      synastrySummary: synastrySummary || 'minimal aspects found',
      todayTransits: transitSummary,
    })

    await prisma.friendCheckIn.create({
      data: {
        fromUserId: userId1,
        toUserId: userId2,
        date: today,
        compatibilityReport: JSON.stringify(report),
        synastrySummary,
      },
    })

    return NextResponse.json({ report, summary: synastrySummary, cached: false })
  } catch (err) {
    console.error('Compatibility error:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 },
    )
  }
}
