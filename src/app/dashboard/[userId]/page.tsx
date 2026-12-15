import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import DailyBriefing from '@/components/DailyBriefing'
import FriendGrid from '@/components/FriendGrid'
import LogoutButton from '@/components/LogoutButton'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyRow = Record<string, any>

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ userId: string }>
}) {
  const { userId } = await params
  const supabase = await createClient()

  const { data: authData } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('*, natal_charts(*)')
    .eq('id', userId)
    .single()

  if (!profile || !profile.natal_charts) notFound()

  const nc = profile.natal_charts as AnyRow
  const houses: { house: number; sign: string; degree: number }[] = JSON.parse(nc.houses_json)
  const aspects: { planet1: string; planet2: string; aspect: string; orb: number }[] = JSON.parse(nc.aspects_json)

  // Other crew members
  const { data: allProfiles } = await supabase
    .from('profiles')
    .select('id, name, natal_charts(sun_sign, moon_sign, rising_sign)')
    .neq('id', userId)
    .order('created_at', { ascending: true })

  const friends = (allProfiles || []).map((p) => {
    const chart = p.natal_charts as AnyRow | null
    return {
      id: p.id,
      name: p.name,
      natalChart: chart
        ? { sunSign: chart.sun_sign, moonSign: chart.moon_sign, risingSign: chart.rising_sign }
        : null,
    }
  })

  const planets = [
    { label: 'Sun', sign: nc.sun_sign, degree: nc.sun_degree },
    { label: 'Moon', sign: nc.moon_sign, degree: nc.moon_degree },
    { label: 'Rising', sign: nc.rising_sign, degree: nc.rising_degree },
    { label: 'Mercury', sign: nc.mercury_sign, degree: nc.mercury_degree },
    { label: 'Venus', sign: nc.venus_sign, degree: nc.venus_degree },
    { label: 'Mars', sign: nc.mars_sign, degree: nc.mars_degree },
    { label: 'Jupiter', sign: nc.jupiter_sign, degree: nc.jupiter_degree },
    { label: 'Saturn', sign: nc.saturn_sign, degree: nc.saturn_degree },
    { label: 'Uranus', sign: nc.uranus_sign, degree: nc.uranus_degree },
    { label: 'Neptune', sign: nc.neptune_sign, degree: nc.neptune_degree },
    { label: 'Pluto', sign: nc.pluto_sign, degree: nc.pluto_degree },
  ]

  return (
    <main className="min-h-screen bg-[#0a0a0a]">
      <header className="border-b border-[#2a2a28] px-6 py-5 flex items-center justify-between">
        <Link href="/" className="font-mono text-xs tracking-widest uppercase text-[#888880] hover:text-[#f5f5f0] transition-colors">
          ← Group Orbit
        </Link>
        <div className="flex items-center gap-4">
          <span className="font-mono text-xs tracking-widest uppercase text-[#555550]">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </span>
          {authData?.user && <LogoutButton />}
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="border-b border-[#2a2a28] pb-12 mb-12">
          <p className="font-mono text-xs tracking-widest uppercase text-[#888880] mb-3">Personal Chart</p>
          <h1 className="text-5xl font-serif mb-8">{profile.name}</h1>
          <div className="grid grid-cols-3 gap-px bg-[#2a2a28] max-w-lg">
            {[
              { symbol: '☀', label: 'Sun', value: nc.sun_sign },
              { symbol: '☽', label: 'Moon', value: nc.moon_sign },
              { symbol: '↑', label: 'Rising', value: nc.rising_sign },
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

        {friends.length > 0 && (
          <div className="mt-16 pt-16 border-t border-[#2a2a28]">
            <p className="font-mono text-xs tracking-widest uppercase text-[#888880] mb-8">The Crew</p>
            <FriendGrid currentUserId={userId} friends={friends} />
          </div>
        )}
      </div>
    </main>
  )
}
