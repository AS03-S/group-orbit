import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import HomeFeed from './HomeFeed'

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, name, reading_tone, natal_charts(sun_sign, moon_sign, rising_sign)')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/onboarding')

  return <HomeFeed userId={profile.id} name={profile.name} />
}
