'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import CityAutocomplete from '@/components/CityAutocomplete'

type ProfileData = {
  id: string
  name: string
  birthDate: string
  birthTime: string
  birthCity: string
  birthLat: number
  birthLng: number
  readingTone: string
}

export default function SettingsContent({ profile }: { profile: ProfileData }) {
  const router = useRouter()
  const [name, setName] = useState(profile.name)
  const [birthDate, setBirthDate] = useState(profile.birthDate)
  const [birthTime, setBirthTime] = useState(profile.birthTime)
  const [birthCity, setBirthCity] = useState(profile.birthCity)
  const [birthLat, setBirthLat] = useState(profile.birthLat)
  const [birthLng, setBirthLng] = useState(profile.birthLng)
  const [readingTone, setReadingTone] = useState(profile.readingTone)

  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setSaved(false)

    try {
      const res = await fetch('/api/settings/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          birthDate,
          birthTime,
          birthCity,
          birthLat,
          birthLng,
          readingTone,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to save')
      }

      setSaved(true)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  async function handleToneChange(tone: string) {
    setReadingTone(tone)
    try {
      await fetch('/api/settings/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ readingTone: tone }),
      })
    } catch {
      // Silently fail — will save on next full save
    }
  }

  async function handleSignOut() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
  }

  async function handleDeleteAccount() {
    setDeleting(true)
    try {
      await fetch('/api/settings/delete-account', { method: 'POST' })
      router.push('/login')
    } catch {
      setDeleting(false)
      setError('Failed to delete account')
    }
  }

  return (
    <div className="max-w-lg mx-auto px-6 pt-12">
      <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-1">
        Settings
      </p>
      <h1 className="font-serif text-3xl text-[#0A0A0A] mb-10">Your Profile</h1>

      {/* Profile Editor */}
      <form onSubmit={handleSave} className="space-y-6 mb-12">
        <div>
          <label className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] block mb-2">
            Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full bg-transparent border border-[#E5E5E5] px-4 py-3 text-[#0A0A0A] font-serif text-lg focus:outline-none focus:border-[#0A0A0A] transition-colors"
          />
        </div>

        <div>
          <label className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] block mb-2">
            Birth Date
          </label>
          <input
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            required
            className="w-full bg-transparent border border-[#E5E5E5] px-4 py-3 text-[#0A0A0A] font-serif text-lg focus:outline-none focus:border-[#0A0A0A] transition-colors"
          />
        </div>

        <div>
          <label className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] block mb-2">
            Birth Time
          </label>
          <input
            type="time"
            value={birthTime}
            onChange={(e) => setBirthTime(e.target.value)}
            required
            className="w-full bg-transparent border border-[#E5E5E5] px-4 py-3 text-[#0A0A0A] font-serif text-lg focus:outline-none focus:border-[#0A0A0A] transition-colors"
          />
        </div>

        <div>
          <label className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] block mb-2">
            Birth City
          </label>
          <CityAutocomplete
            value={birthCity}
            onSelect={({ display, lat, lng }) => {
              setBirthCity(display)
              setBirthLat(lat)
              setBirthLng(lng)
            }}
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}
        {saved && <p className="text-sm text-green-700">Changes saved. Your chart has been recalculated.</p>}

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-[#0A0A0A] text-white py-3 font-mono text-xs tracking-widest uppercase hover:bg-[#333] transition-colors disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>

      {/* Reading Tone */}
      <div className="border-t border-[#E5E5E5] pt-8 mb-12">
        <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-4">
          Reading Tone
        </p>
        <div className="space-y-3">
          <button
            onClick={() => handleToneChange('classic')}
            className={`w-full text-left border p-4 transition-colors ${
              readingTone === 'classic'
                ? 'border-[#0A0A0A] bg-[#F7F7F7]'
                : 'border-[#E5E5E5]'
            }`}
          >
            <p className="font-serif text-[#0A0A0A] mb-1">Classic</p>
            <p className="text-xs text-[#6B6B6B]">
              Deadpan, biting, poetic. The Co-Star voice: uncomfortably specific, no sugarcoating.
            </p>
          </button>
          <button
            onClick={() => handleToneChange('gentle')}
            className={`w-full text-left border p-4 transition-colors ${
              readingTone === 'gentle'
                ? 'border-[#0A0A0A] bg-[#F7F7F7]'
                : 'border-[#E5E5E5]'
            }`}
          >
            <p className="font-serif text-[#0A0A0A] mb-1">Gentle</p>
            <p className="text-xs text-[#6B6B6B]">
              Warm, reflective, wise. Like a kind therapist who also reads charts.
            </p>
          </button>
        </div>
      </div>

      {/* Group Info */}
      <div className="border-t border-[#E5E5E5] pt-8 mb-12">
        <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-4">
          Group
        </p>
        <p className="text-sm text-[#6B6B6B]">
          Share the invite code with friends to let them join.
        </p>
      </div>

      {/* Account */}
      <div className="border-t border-[#E5E5E5] pt-8 mb-20">
        <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-4">
          Account
        </p>
        <div className="space-y-3">
          <button
            onClick={handleSignOut}
            className="w-full border border-[#E5E5E5] py-3 font-mono text-xs tracking-widest uppercase text-[#0A0A0A] hover:bg-[#F7F7F7] transition-colors"
          >
            Sign Out
          </button>

          {!showDeleteConfirm ? (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="w-full border border-red-200 py-3 font-mono text-xs tracking-widest uppercase text-red-600 hover:bg-red-50 transition-colors"
            >
              Delete Account
            </button>
          ) : (
            <div className="border border-red-300 p-4 bg-red-50">
              <p className="text-sm text-red-800 mb-3">
                This will permanently delete your account, chart, and all readings. This cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleDeleteAccount}
                  disabled={deleting}
                  className="flex-1 bg-red-600 text-white py-2 font-mono text-xs tracking-widest uppercase hover:bg-red-700 transition-colors disabled:opacity-50"
                >
                  {deleting ? 'Deleting...' : 'Confirm Delete'}
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 border border-[#E5E5E5] py-2 font-mono text-xs tracking-widest uppercase hover:bg-[#F7F7F7] transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
