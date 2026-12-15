import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const { email, password, inviteCode } = await req.json()

  if (!email || !password || !inviteCode) {
    return NextResponse.json({ error: 'All fields required' }, { status: 400 })
  }

  // Validate invite code server-side
  const validCode = process.env.GROUP_INVITE_CODE
  if (!validCode || inviteCode !== validCode) {
    return NextResponse.json({ error: 'Invalid invite code' }, { status: 403 })
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signUp({ email, password })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  // If email confirmation is required, session will be null
  if (!data.session) {
    return NextResponse.json({ needsConfirmation: true })
  }

  return NextResponse.json({ user: data.user })
}
