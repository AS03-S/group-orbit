import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import GroupContent from './GroupContent'

export default async function GroupPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, name')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/onboarding')
  return <GroupContent userId={profile.id} name={profile.name} />
}
