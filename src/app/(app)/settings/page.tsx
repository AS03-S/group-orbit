import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import SettingsContent from './SettingsContent'

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, name, birth_date, birth_time, birth_city, birth_lat, birth_lng, reading_tone')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/onboarding')

  return (
    <SettingsContent
      profile={{
        id: profile.id,
        name: profile.name,
        birthDate: profile.birth_date,
        birthTime: profile.birth_time,
        birthCity: profile.birth_city,
        birthLat: profile.birth_lat,
        birthLng: profile.birth_lng,
        readingTone: profile.reading_tone || 'classic',
      }}
    />
  )
}
