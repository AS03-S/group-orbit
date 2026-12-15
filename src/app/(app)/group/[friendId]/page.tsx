import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import CompatibilityView from './CompatibilityView'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyRow = Record<string, any>

export default async function FriendPage({ params }: { params: Promise<{ friendId: string }> }) {
  const { friendId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Fetch both profiles
  const [{ data: me }, { data: friend }] = await Promise.all([
    supabase.from('profiles').select('id, name, natal_charts(sun_sign, moon_sign, rising_sign)').eq('id', user.id).single(),
    supabase.from('profiles').select('id, name, natal_charts(sun_sign, moon_sign, rising_sign)').eq('id', friendId).single(),
  ])

  if (!me || !friend) redirect('/group')

  const myChart = me.natal_charts as AnyRow | null
  const friendChart = friend.natal_charts as AnyRow | null

  return (
    <CompatibilityView
      userId={user.id}
      friendId={friendId}
      myName={me.name}
      friendName={friend.name}
      myBig3={myChart ? `${myChart.sun_sign} / ${myChart.moon_sign} / ${myChart.rising_sign}` : ''}
      friendBig3={friendChart ? `${friendChart.sun_sign} / ${friendChart.moon_sign} / ${friendChart.rising_sign}` : ''}
    />
  )
}
