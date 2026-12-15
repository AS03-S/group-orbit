import { GoogleGenAI } from '@google/genai'

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! })

const PRIMARY_MODEL = 'gemini-3.8-flash'
const FALLBACK_MODEL = 'gemini-4-hydrogen'

async function generate(prompt: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: PRIMARY_MODEL,
      contents: prompt,
    })
    return response.text ?? ''
  } catch {
    const response = await ai.models.generateContent({
      model: FALLBACK_MODEL,
      contents: prompt,
    })
    return response.text ?? ''
  }
}

function toneInstruction(tone: string): string {
  if (tone === 'gentle') {
    return 'Write in a gentle, reflective, warm but wise voice — like a kind therapist who also reads charts. Be honest but compassionate.'
  }
  return 'Write in Co–Star\'s signature voice: deadpan, biting, poetic, uncomfortably specific. Short sharp sentences. No filler. No sugarcoating. Never say "AI" or reference being a language model — you ARE an astrologer.'
}

// ─── Daily Briefing ──────────────────────────────────────────

export type PressurePoint = { text: string; intensity: number }

export type DailyBriefingResult = {
  atAGlance: string
  dos: string[]
  donts: string[]
  pressurePoints: {
    self: PressurePoint
    social: PressurePoint
    work: PressurePoint
    love: PressurePoint
  }
  transitNotes: string[]
}

export async function generateDailyBriefing(params: {
  name: string
  sunSign: string
  moonSign: string
  risingSign: string
  transits: string
  tone?: string
}): Promise<DailyBriefingResult> {
  const { name, sunSign, moonSign, risingSign, transits, tone = 'classic' } = params

  const prompt = `${toneInstruction(tone)}

You are writing a daily astrological briefing for ${name}: Sun in ${sunSign}, Moon in ${moonSign}, ${risingSign} Rising.

Today's planetary transits hitting their chart: ${transits}

Respond with ONLY valid JSON (no markdown, no code blocks):
{
  "atAGlance": "One punchy deadpan sentence — the entire day's energy distilled into a single editorial line. Max 15 words.",
  "dos": ["hyper-specific do #1", "hyper-specific do #2", "hyper-specific do #3"],
  "donts": ["hyper-specific dont #1", "hyper-specific dont #2", "hyper-specific dont #3"],
  "pressurePoints": {
    "self": { "text": "2 sentences on how today's transits affect their inner world, identity, and ego.", "intensity": 3 },
    "social": { "text": "2 sentences on friendships, social energy, group dynamics today.", "intensity": 2 },
    "work": { "text": "2 sentences on career, routine, productivity, discipline today.", "intensity": 4 },
    "love": { "text": "2 sentences on romance, desire, intimacy, attraction today.", "intensity": 3 }
  },
  "transitNotes": ["notable transit #1", "notable transit #2"]
}

Intensity is 1-5 (1 = calm, 5 = intense). Base it on actual transit severity.`

  const text = await generate(prompt)
  try {
    return JSON.parse(text)
  } catch {
    return {
      atAGlance: 'The stars have opinions today.',
      dos: ['Move intentionally', 'Say less', 'Hydrate'],
      donts: ['Overthink it', 'Text first', 'Compare yourself'],
      pressurePoints: {
        self: { text: `${sunSign} Sun is processing. Give yourself space.`, intensity: 3 },
        social: { text: 'Keep interactions light today.', intensity: 2 },
        work: { text: 'Focus is available if you stop resisting it.', intensity: 3 },
        love: { text: `${moonSign} Moon wants connection but won't ask for it.`, intensity: 2 },
      },
      transitNotes: [transits],
    }
  }
}

// ─── Placement Interpretation ────────────────────────────────

export type PlacementInterpretation = {
  planetInSign: string
  planetInHouse: string
}

export async function generatePlacementInterpretation(params: {
  name: string
  planet: string
  sign: string
  degree: number
  house: number
  tone?: string
}): Promise<PlacementInterpretation> {
  const { name, planet, sign, degree, house, tone = 'classic' } = params

  const prompt = `${toneInstruction(tone)}

Write a natal chart interpretation for ${name}'s ${planet} at ${degree.toFixed(1)}° ${sign} in the ${house}${house === 1 ? 'st' : house === 2 ? 'nd' : house === 3 ? 'rd' : 'th'} House.

Respond with ONLY valid JSON (no markdown):
{
  "planetInSign": "3-5 sentences interpreting ${planet} in ${sign}. What does this placement mean for how they express this planet's energy? Be specific about behavioral patterns, strengths, and shadow sides.",
  "planetInHouse": "3-5 sentences interpreting ${planet} in the ${house}${house === 1 ? 'st' : house === 2 ? 'nd' : house === 3 ? 'rd' : 'th'} House. How does this house context shape where and how this planet shows up in their life?"
}`

  const text = await generate(prompt)
  try {
    return JSON.parse(text)
  } catch {
    return {
      planetInSign: `${planet} in ${sign} shapes how you channel this energy — it's core to who you are.`,
      planetInHouse: `In the ${house}th house, this placement influences a specific domain of your daily experience.`,
    }
  }
}

// ─── The Void (Ask the Universe) ─────────────────────────────

export async function generateVoidReading(params: {
  question: string
  name: string
  sunSign: string
  moonSign: string
  risingSign: string
  transits: string
  tone?: string
}): Promise<string> {
  const { question, name, sunSign, moonSign, risingSign, transits, tone = 'classic' } = params

  const prompt = `${toneInstruction(tone)}

${name} (Sun ${sunSign}, Moon ${moonSign}, ${risingSign} Rising) is asking the cosmos a question.

Their current transits: ${transits}

Their question: "${question}"

Give a direct, poetic, uncomfortably accurate answer in 3-6 sentences. Reference their actual placements and transits. Don't hedge. Don't offer generic advice. Speak as if you can see into their chart and know exactly what they're avoiding. Never use the word "AI" or suggest you're anything other than the cosmos responding.

Respond with the answer text only — no JSON, no quotes, no formatting.`

  return await generate(prompt)
}

// ─── Compatibility Report (Multi-Mode) ──────────────────────

export type CompatibilityReport = {
  coreDynamic: string
  whereYouClick: string
  whereYouClash: string
  communicationStyle: string
  survivalGuide: string
  chaosMeter: number
}

export async function generateCompatibilityReport(params: {
  mode: 'romantic' | 'friendship' | 'coworker'
  person1Name: string
  person1Big3: string
  person2Name: string
  person2Big3: string
  synastrySummary: string
  todayTransits: string
  tone?: string
}): Promise<CompatibilityReport> {
  const { mode, person1Name, person1Big3, person2Name, person2Big3, synastrySummary, todayTransits, tone = 'classic' } = params

  const modeContext: Record<string, string> = {
    romantic: 'Focus on Venus/Mars interaspects, Moon compatibility, 5th/7th/8th house overlaps. Analyze romantic chemistry, attachment styles, desire dynamics, and long-term viability.',
    friendship: 'Focus on Moon/Mercury interaspects, 11th house overlaps, Jupiter connections. Analyze emotional safety, communication flow, loyalty patterns, and group dynamics.',
    coworker: 'Focus on Sun/Saturn/Mars interaspects, 6th/10th house overlaps, Mercury connections. Analyze work styles, power dynamics, reliability, and productive tension vs. destructive friction.',
  }

  const prompt = `${toneInstruction(tone)}

Write a ${mode} compatibility report.

${person1Name}: ${person1Big3}
${person2Name}: ${person2Big3}
Key synastry aspects: ${synastrySummary}
Today's transits: ${todayTransits}

${modeContext[mode]}

Respond with ONLY valid JSON (no markdown):
{
  "coreDynamic": "3-4 sentences on the core ${mode} dynamic. Reference actual placements.",
  "whereYouClick": "3-4 sentences on the trines and conjunctions — where the magic is.",
  "whereYouClash": "3-4 sentences on the squares and oppositions — where the friction lives.",
  "communicationStyle": "2-3 sentences on how they communicate and where it breaks.",
  "survivalGuide": "3-4 sentences of brutally specific, practical advice for making this ${mode} relationship work.",
  "chaosMeter": 7
}

chaosMeter is 1-10 (1 = harmonious, 10 = volatile).`

  const text = await generate(prompt)
  try {
    return JSON.parse(text)
  } catch {
    return {
      coreDynamic: 'There is energy here. The question is what you do with it.',
      whereYouClick: 'You share enough to stay interested.',
      whereYouClash: 'The friction is real but not fatal.',
      communicationStyle: 'You speak different languages. That can be interesting or exhausting.',
      survivalGuide: 'Lower your expectations. Raise your honesty. Meet in the middle.',
      chaosMeter: 5,
    }
  }
}

// ─── Transit Radar (Group Feature) ──────────────────────────

export type TransitRadarResult = {
  mainCharacter: { userId: string; name: string; reason: string }
  highlights: Array<{ userId: string; name: string; transit: string }>
}

export async function generateTransitRadar(params: {
  profiles: Array<{
    userId: string
    name: string
    sunSign: string
    moonSign: string
    risingSign: string
    topTransit: string
  }>
  tone?: string
}): Promise<TransitRadarResult> {
  const { profiles, tone = 'classic' } = params

  const profileList = profiles
    .map((p) => `- ${p.name} (id:${p.userId}): Sun ${p.sunSign}, Moon ${p.moonSign}, ${p.risingSign} Rising. Top transit: ${p.topTransit}`)
    .join('\n')

  const prompt = `${toneInstruction(tone)}

Here are the members of a friend group and their most intense transit today:

${profileList}

Decide who is today's "Main Character" — the person whose transit is the most intense, dramatic, or transformative.

Respond with ONLY valid JSON (no markdown):
{
  "mainCharacter": {
    "userId": "the userId of the person",
    "name": "their name",
    "reason": "One punchy sentence explaining why they're the main character today, referencing their specific transit."
  },
  "highlights": [
    { "userId": "id", "name": "Name", "transit": "One-line transit headline for this person" }
  ]
}

Include ALL group members in highlights.`

  const text = await generate(prompt)
  try {
    return JSON.parse(text)
  } catch {
    const first = profiles[0]
    return {
      mainCharacter: {
        userId: first?.userId ?? '',
        name: first?.name ?? 'Unknown',
        reason: 'The cosmos are stirring something today.',
      },
      highlights: profiles.map((p) => ({
        userId: p.userId,
        name: p.name,
        transit: p.topTransit || 'Transits in progress.',
      })),
    }
  }
}
