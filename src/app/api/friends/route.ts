import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyRow = Record<string, any>

export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const type = req.nextUrl.searchParams.get('type') || 'friends'

  if (type === 'requests') {
    // Pending requests where I'm the friend_id
    const { data } = await supabase
      .from('friendships')
      .select('id, user_id, created_at, profiles!friendships_user_id_fkey(id, name, natal_charts(sun_sign, moon_sign, rising_sign))')
      .eq('friend_id', user.id)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })

    const requests = (data || []).map((r) => {
      const p = r.profiles as AnyRow
      const nc = p?.natal_charts as AnyRow | null
      return {
        friendshipId: r.id,
        userId: r.user_id,
        name: p?.name || 'Unknown',
        sunSign: nc?.sun_sign,
        moonSign: nc?.moon_sign,
        risingSign: nc?.rising_sign,
        createdAt: r.created_at,
      }
    })

    return NextResponse.json(requests)
  }

  // Accepted friends (both directions)
  const { data: sent } = await supabase
    .from('friendships')
    .select('friend_id, profiles!friendships_friend_id_fkey(id, name, natal_charts(sun_sign, moon_sign, rising_sign))')
    .eq('user_id', user.id)
    .eq('status', 'accepted')

  const { data: received } = await supabase
    .from('friendships')
    .select('user_id, profiles!friendships_user_id_fkey(id, name, natal_charts(sun_sign, moon_sign, rising_sign))')
    .eq('friend_id', user.id)
    .eq('status', 'accepted')

  const friends = [
    ...(sent || []).map((f) => {
      const p = f.profiles as AnyRow
      const nc = p?.natal_charts as AnyRow | null
      return { id: p?.id, name: p?.name, sunSign: nc?.sun_sign, moonSign: nc?.moon_sign, risingSign: nc?.rising_sign }
    }),
    ...(received || []).map((f) => {
      const p = f.profiles as AnyRow
      const nc = p?.natal_charts as AnyRow | null
      return { id: p?.id, name: p?.name, sunSign: nc?.sun_sign, moonSign: nc?.moon_sign, risingSign: nc?.rising_sign }
    }),
  ]

  return NextResponse.json(friends)
}

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { email } = await req.json()
  if (!email?.trim()) return NextResponse.json({ error: 'Email required' }, { status: 400 })

  // Find user by email in profiles
  const { data: target } = await supabase
    .from('profiles')
    .select('id')
    .eq('email', email.trim().toLowerCase())
    .single()

  if (!target) return NextResponse.json({ error: 'No user found with that email' }, { status: 404 })
  if (target.id === user.id) return NextResponse.json({ error: 'Cannot add yourself' }, { status: 400 })

  // Check if friendship already exists
  const { data: existing } = await supabase
    .from('friendships')
    .select('id, status')
    .or(`and(user_id.eq.${user.id},friend_id.eq.${target.id}),and(user_id.eq.${target.id},friend_id.eq.${user.id})`)
    .limit(1)
    .maybeSingle()

  if (existing) {
    return NextResponse.json(
      { error: existing.status === 'pending' ? 'Request already sent' : 'Already friends' },
      { status: 400 },
    )
  }

  const { error } = await supabase.from('friendships').insert({
    user_id: user.id,
    friend_id: target.id,
    status: 'pending',
  })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true, message: 'Friend request sent' })
}

export async function PATCH(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { friendshipId, action } = await req.json()

  if (action === 'accept') {
    await supabase
      .from('friendships')
      .update({ status: 'accepted' })
      .eq('id', friendshipId)
      .eq('friend_id', user.id) // Can only accept requests sent TO me

    return NextResponse.json({ success: true })
  }

  if (action === 'decline') {
    await supabase
      .from('friendships')
      .delete()
      .eq('id', friendshipId)
      .eq('friend_id', user.id)

    return NextResponse.json({ success: true })
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
}
