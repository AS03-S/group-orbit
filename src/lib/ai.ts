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

export type DailyBriefingResult = {
  vibeCheck: string
  dos: string[]
  donts: string[]
  brutalRoast: string
  transitNotes: string[]
}

export async function generateDailyBriefing(params: {
  name: string
  sunSign: string
  moonSign: string
  risingSign: string
  transits: string
}): Promise<DailyBriefingResult> {
  const { name, sunSign, moonSign, risingSign, transits } = params

  const prompt = `You are an astrologer who is simultaneously deeply knowledgeable, brutally honest, and unhinged-funny in a Co-Star way.

Generate a daily briefing for ${name} who has Sun in ${sunSign}, Moon in ${moonSign}, and ${risingSign} Rising.

Today's relevant planetary transits: ${transits}

Respond with ONLY valid JSON in this exact format (no markdown, no code blocks):
{
  "vibeCheck": "A 2-3 sentence brutally specific vibe check for today. Be poetic but mean. Reference actual transits.",
  "dos": ["specific do #1", "specific do #2", "specific do #3"],
  "donts": ["specific dont #1", "specific dont #2", "specific dont #3"],
  "brutalRoast": "A 3-4 sentence hyper-personalized roast based on their big three and today's transits. Make it funny and uncomfortably specific about the shadow side of their placements.",
  "transitNotes": ["transit note 1", "transit note 2"]
}`

  const text = await generate(prompt)

  try {
    return JSON.parse(text)
  } catch {
    return {
      vibeCheck: `${sunSign} energy is complicated today. The stars are doing something.`,
      dos: ['Breathe intentionally', 'Text someone first', 'Drink water'],
      donts: ['Make impulsive decisions', 'Overshare', 'Spiral'],
      brutalRoast: `Classic ${sunSign}—even the cosmos are exhausted by you today.`,
      transitNotes: [transits],
    }
  }
}

export type CompatibilityReport = {
  overallVibe: string
  communication: string
  emotionalSync: string
  clashPoints: string
  todayForecast: string
  chaosMeter: number
}

export async function generateCompatibilityReport(params: {
  person1Name: string
  person1Big3: string
  person2Name: string
  person2Big3: string
  synastrySummary: string
  todayTransits: string
}): Promise<CompatibilityReport> {
  const { person1Name, person1Big3, person2Name, person2Big3, synastrySummary, todayTransits } = params

  const prompt = `You are a brutally honest, darkly funny astrologer writing a compatibility report.

${person1Name}: ${person1Big3}
${person2Name}: ${person2Big3}
Synastry aspects: ${synastrySummary}
Today's transits: ${todayTransits}

Write a "Friendship/Chaos Report" for ${person1Name} and ${person2Name}.

Respond with ONLY valid JSON (no markdown, no code blocks):
{
  "overallVibe": "2-3 sentences on the overall dynamic. Be specific, reference their actual placements.",
  "communication": "2 sentences on how they communicate and where it breaks down.",
  "emotionalSync": "2 sentences on emotional compatibility—be honest about where it's messy.",
  "clashPoints": "2-3 sentences on the specific ways they will drive each other insane today given the transits.",
  "todayForecast": "2-3 sentences on how today's transits specifically affect their dynamic RIGHT NOW.",
  "chaosMeter": 7
}`

  const text = await generate(prompt)

  try {
    return JSON.parse(text)
  } catch {
    return {
      overallVibe: 'These two have... energy.',
      communication: 'They talk. Sometimes it goes well.',
      emotionalSync: "Emotionally, it's complicated.",
      clashPoints: 'They clash on the things that matter most.',
      todayForecast: 'Today is a day.',
      chaosMeter: 5,
    }
  }
}
