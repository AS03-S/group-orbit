'use client'

import { useState } from 'react'
import CompatibilityModal from './CompatibilityModal'

type Friend = {
  id: string
  name: string
  natalChart: { sunSign: string; moonSign: string; risingSign: string } | null
}

export default function FriendGrid({
  currentUserId,
  friends,
}: {
  currentUserId: string
  friends: Friend[]
}) {
  const [selected, setSelected] = useState<Friend | null>(null)

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-[#2a2a28]">
        {friends.map((f) => (
          <button
            key={f.id}
            onClick={() => setSelected(f)}
            className="bg-[#0a0a0a] p-6 text-left hover:bg-[#111111] transition-colors group"
          >
            <p className="font-mono text-xs tracking-widest uppercase text-[#555550] mb-2 group-hover:text-[#888880] transition-colors">
              Check Synastry →
            </p>
            <h3 className="text-xl font-serif mb-4">{f.name}</h3>
            {f.natalChart ? (
              <div className="flex gap-4">
                {[
                  { label: '☀', value: f.natalChart.sunSign },
                  { label: '☽', value: f.natalChart.moonSign },
                  { label: '↑', value: f.natalChart.risingSign },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <p className="font-mono text-[10px] tracking-widest uppercase text-[#555550]">{label}</p>
                    <p className="font-mono text-xs text-[#888880]">{value}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="font-mono text-xs text-[#555550]">No chart</p>
            )}
          </button>
        ))}
      </div>

      {selected && (
        <CompatibilityModal
          currentUserId={currentUserId}
          friend={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  )
}
