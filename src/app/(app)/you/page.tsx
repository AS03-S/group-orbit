import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import YouContent from './YouContent'

export default async function YouPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*, natal_charts(*)')
    .eq('id', user.id)
    .single()

  if (!profile?.natal_charts) redirect('/onboarding')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const nc = profile.natal_charts as Record<string, any>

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

  const houses = JSON.parse(nc.houses_json)
  const aspects = JSON.parse(nc.aspects_json)

  return (
    <YouContent
      userId={user.id}
      name={profile.name}
      planets={planets}
      houses={houses}
      aspects={aspects}
    />
  )
}
