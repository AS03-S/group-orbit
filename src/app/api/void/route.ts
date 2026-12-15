import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { calculateTransits } from '@/lib/astrology'
import { generateVoidReading } from '@/lib/ai'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyRow = Record<string, any>

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { question } = await req.json()
    if (!question?.trim()) {
      return NextResponse.json({ error: 'Question required' }, { status: 400 })
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('name, reading_tone, natal_charts(sun_sign, moon_sign, rising_sign)')
      .eq('id', user.id)
      .single()

    if (!profile?.natal_charts) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    const nc = profile.natal_charts as AnyRow
    const transits = await calculateTransits()
    const transitSummary = Object.entries(transits)
      .slice(0, 5)
      .map(([planet, data]) => `${planet} in ${(data as AnyRow).sign}`)
      .join(', ')

    const answer = await generateVoidReading({
      question,
      name: profile.name,
      sunSign: nc.sun_sign,
      moonSign: nc.moon_sign,
      risingSign: nc.rising_sign,
      transits: transitSummary,
      tone: profile.reading_tone || 'classic',
    })

    // Save to history
    await supabase.from('void_readings').insert({
      user_id: user.id,
      question,
      answer,
    })

    return NextResponse.json({ answer })
  } catch (err) {
    console.error('Void reading error:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 },
    )
  }
}
