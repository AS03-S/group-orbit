import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import DailyBriefing from '@/components/DailyBriefing'
import FriendGrid from '@/components/FriendGrid'

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ userId: string }>
}) {
  const { userId } = await params

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { natalChart: true },
  })

  if (!user || !user.natalChart) notFound()

  const nc = user.natalChart
  const houses: { house: number; sign: string; degree: number }[] = JSON.parse(nc.housesJson)
  const aspects: { planet1: string; planet2: string; aspect: string; orb: number }[] = JSON.parse(nc.aspectsJson)

  const allUsers = await prisma.user.findMany({
    where: { id: { not: userId } },
    select: {
      id: true,
      name: true,
      natalChart: { select: { sunSign: true, moonSign: true, risingSign: true } },
    },
    orderBy: { createdAt: 'asc' },
  })

  const planets = [
    { label: 'Sun', sign: nc.sunSign, degree: nc.sunDegree },
    { label: 'Moon', sign: nc.moonSign, degree: nc.moonDegree },
    { label: 'Rising', sign: nc.risingSign, degree: nc.risingDegree },
    { label: 'Mercury', sign: nc.mercurySign, degree: nc.mercuryDegree },
    { label: 'Venus', sign: nc.venusSign, degree: nc.venusDegree },
    { label: 'Mars', sign: nc.marsSign, degree: nc.marsDegree },
    { label: 'Jupiter', sign: nc.jupiterSign, degree: nc.jupiterDegree },
    { label: 'Saturn', sign: nc.saturnSign, degree: nc.saturnDegree },
    { label: 'Uranus', sign: nc.uranusSign, degree: nc.uranusDegree },
    { label: 'Neptune', sign: nc.neptuneSign, degree: nc.neptuneDegree },
    { label: 'Pluto', sign: nc.plutoSign, degree: nc.plutoDegree },
  ]

  return (
    <main className="min-h-screen bg-[#0a0a0a]">
      <header className="border-b border-[#2a2a28] px-6 py-5 flex items-center justify-between">
        <Link href="/" className="font-mono text-xs tracking-widest uppercase text-[#888880] hover:text-[#f5f5f0] transition-colors">
          ← Group Orbit
        </Link>
        <span className="font-mono text-xs tracking-widest uppercase text-[#555550]">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </span>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="border-b border-[#2a2a28] pb-12 mb-12">
          <p className="font-mono text-xs tracking-widest uppercase text-[#888880] mb-3">Personal Chart</p>
          <h1 className="text-5xl font-serif mb-8">{user.name}</h1>
          <div className="grid grid-cols-3 gap-px bg-[#2a2a28] max-w-lg">
            {[
              { symbol: '☀', label: 'Sun', value: nc.sunSign },
              { symbol: '☽', label: 'Moon', value: nc.moonSign },
              { symbol: '↑', label: 'Rising', value: nc.risingSign },
            ].map(({ symbol, label, value }) => (
              <div key={label} className="bg-[#0a0a0a] p-5">
                <p className="font-mono text-xs tracking-widest uppercase text-[#555550] mb-1">{symbol} {label}</p>
                <p className="text-xl font-serif">{value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <p className="font-mono text-xs tracking-widest uppercase text-[#888880] mb-6">Natal Placements</p>
            <table className="w-full border-collapse">
              <tbody>
                {planets.map(({ label, sign, degree }) => (
                  <tr key={label} className="border-b border-[#2a2a28]">
                    <td className="py-3 font-mono text-xs tracking-widest uppercase text-[#555550] w-24">{label}</td>
                    <td className="py-3 font-serif text-[#f5f5f0]">{sign}</td>
                    <td className="py-3 font-mono text-xs text-[#888880] text-right">{degree.toFixed(1)}°</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-10">
              <p className="font-mono text-xs tracking-widest uppercase text-[#888880] mb-4">House Cusps</p>
              <div className="grid grid-cols-2 gap-px bg-[#2a2a28]">
                {houses.map((h) => (
                  <div key={h.house} className="bg-[#0a0a0a] px-4 py-3">
                    <span className="font-mono text-xs text-[#555550] mr-3">H{h.house}</span>
                    <span className="font-mono text-xs text-[#f5f5f0]">{h.sign}</span>
                    <span className="font-mono text-xs text-[#555550] ml-2">{h.degree.toFixed(1)}°</span>
                  </div>
                ))}
              </div>
            </div>

            {aspects.length > 0 && (
              <div className="mt-10">
                <p className="font-mono text-xs tracking-widest uppercase text-[#888880] mb-4">Major Aspects</p>
                <div className="space-y-1">
                  {aspects.slice(0, 10).map((a, i) => (
                    <div key={i} className="flex items-center gap-3 py-2 border-b border-[#1a1a18]">
                      <span className="font-mono text-xs text-[#f5f5f0] w-20">{a.planet1}</span>
                      <span className="font-mono text-xs text-[#888880] w-20 uppercase">{a.aspect}</span>
                      <span className="font-mono text-xs text-[#f5f5f0] w-20">{a.planet2}</span>
                      <span className="font-mono text-xs text-[#555550]">{a.orb}°</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div>
            <p className="font-mono text-xs tracking-widest uppercase text-[#888880] mb-6">Today&apos;s Briefing</p>
            <DailyBriefing userId={userId} />
          </div>
        </div>

        {allUsers.length > 0 && (
          <div className="mt-16 pt-16 border-t border-[#2a2a28]">
            <p className="font-mono text-xs tracking-widest uppercase text-[#888880] mb-8">The Crew</p>
            <FriendGrid currentUserId={userId} friends={allUsers} />
          </div>
        )}
      </div>
    </main>
  )
}
