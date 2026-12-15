import Link from 'next/link'
import { prisma } from '@/lib/db'

export default async function Home() {
  let users: { id: string; name: string; natalChart: { sunSign: string; moonSign: string; risingSign: string } | null }[] = []
  try {
    users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        natalChart: {
          select: { sunSign: true, moonSign: true, risingSign: true },
        },
      },
      orderBy: { createdAt: 'asc' },
    })
  } catch {
    // DB not yet seeded
  }

  return (
    <main className="min-h-screen bg-[#0a0a0a]">
      <header className="border-b border-[#2a2a28] px-6 py-5 flex items-center justify-between">
        <span className="font-mono text-xs tracking-widest uppercase text-[#888880]">Group Orbit</span>
        <Link
          href="/onboarding"
          className="font-mono text-xs tracking-widest uppercase border border-[#f5f5f0] px-4 py-2 hover:bg-[#f5f5f0] hover:text-[#0a0a0a] transition-colors"
        >
          + Join
        </Link>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-16">
        <div className="mb-16 border-b border-[#2a2a28] pb-16">
          <p className="font-mono text-xs tracking-widest uppercase text-[#888880] mb-6">The Cosmos, But Make It Personal</p>
          <h1 className="text-6xl font-serif mb-6 leading-tight">
            Group<br />Orbit
          </h1>
          <p className="text-[#888880] text-lg max-w-lg leading-relaxed font-sans">
            Real natal charts. AI-generated daily briefings. Synastry reports for your whole crew. No premium tier. No strangers.
          </p>
        </div>

        {users.length > 0 ? (
          <div>
            <p className="font-mono text-xs tracking-widest uppercase text-[#888880] mb-8">The Crew ({users.length})</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-[#2a2a28]">
              {users.map((u) => (
                <Link
                  key={u.id}
                  href={`/dashboard/${u.id}`}
                  className="bg-[#0a0a0a] p-6 hover:bg-[#111111] transition-colors group"
                >
                  <p className="font-mono text-xs tracking-widest uppercase text-[#888880] mb-2 group-hover:text-[#f5f5f0] transition-colors">
                    View Chart
                  </p>
                  <h2 className="text-2xl font-serif mb-4">{u.name}</h2>
                  {u.natalChart ? (
                    <div className="flex gap-4">
                      {[
                        { label: '☀', value: u.natalChart.sunSign },
                        { label: '☽', value: u.natalChart.moonSign },
                        { label: '↑', value: u.natalChart.risingSign },
                      ].map(({ label, value }) => (
                        <div key={label}>
                          <p className="font-mono text-[10px] tracking-widest uppercase text-[#555550]">{label}</p>
                          <p className="font-mono text-xs text-[#f5f5f0]">{value}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="font-mono text-xs text-[#555550]">Chart pending…</p>
                  )}
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className="border border-[#2a2a28] p-12 text-center">
            <p className="font-mono text-xs tracking-widest uppercase text-[#555550] mb-6">No charts yet</p>
            <p className="text-[#888880] mb-8 font-sans">
              Be the first. Add your birth details and generate your natal chart.
            </p>
            <Link
              href="/onboarding"
              className="font-mono text-xs tracking-widest uppercase border border-[#f5f5f0] px-6 py-3 hover:bg-[#f5f5f0] hover:text-[#0a0a0a] transition-colors inline-block"
            >
              Generate My Chart →
            </Link>
          </div>
        )}
      </div>
    </main>
  )
}
