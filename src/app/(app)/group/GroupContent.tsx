'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'

type Friend = {
  id: string
  name: string
  sunSign?: string
  moonSign?: string
  risingSign?: string
}

type FriendRequest = {
  friendshipId: string
  userId: string
  name: string
  sunSign?: string
  moonSign?: string
  risingSign?: string
  createdAt: string
}

export default function GroupContent({ userId, name }: { userId: string; name: string }) {
  const [email, setEmail] = useState('')
  const [addMessage, setAddMessage] = useState<{ text: string; isError: boolean } | null>(null)
  const [addLoading, setAddLoading] = useState(false)

  const [friends, setFriends] = useState<Friend[]>([])
  const [friendsLoading, setFriendsLoading] = useState(true)

  const [requests, setRequests] = useState<FriendRequest[]>([])
  const [requestsLoading, setRequestsLoading] = useState(true)

  const fetchFriends = useCallback(() => {
    fetch('/api/friends?type=friends')
      .then((r) => {
        if (!r.ok) throw new Error()
        return r.json()
      })
      .then(setFriends)
      .catch(() => {})
      .finally(() => setFriendsLoading(false))
  }, [])

  const fetchRequests = useCallback(() => {
    fetch('/api/friends?type=requests')
      .then((r) => {
        if (!r.ok) throw new Error()
        return r.json()
      })
      .then(setRequests)
      .catch(() => {})
      .finally(() => setRequestsLoading(false))
  }, [])

  useEffect(() => {
    fetchFriends()
    fetchRequests()
  }, [fetchFriends, fetchRequests])

  async function handleAddFriend() {
    if (!email.trim() || addLoading) return

    setAddLoading(true)
    setAddMessage(null)

    try {
      const res = await fetch('/api/friends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      })

      const data = await res.json()

      if (!res.ok) {
        setAddMessage({ text: data.error || 'Something went wrong', isError: true })
        return
      }

      setAddMessage({ text: data.message || 'Friend request sent', isError: false })
      setEmail('')
    } catch {
      setAddMessage({ text: 'Failed to send request', isError: true })
    } finally {
      setAddLoading(false)
    }
  }

  async function handleRequest(friendshipId: string, action: 'accept' | 'decline') {
    try {
      await fetch('/api/friends', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ friendshipId, action }),
      })

      setRequests((prev) => prev.filter((r) => r.friendshipId !== friendshipId))

      if (action === 'accept') {
        fetchFriends()
      }
    } catch {
      // Silently fail
    }
  }

  return (
    <div className="max-w-lg mx-auto px-6 pt-12 pb-24">
      {/* Header */}
      <h1 className="font-serif text-3xl text-[#0A0A0A] mb-1">Group</h1>
      <p className="text-sm text-[#6B6B6B] mb-8">Your cosmic circle</p>

      {/* Add Friend */}
      <div className="mb-8">
        <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-3">
          Add Friend
        </p>
        <div className="flex gap-2">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter their email"
            className="flex-1 border border-[#E5E5E5] px-4 py-2.5 text-sm text-[#0A0A0A] placeholder-[#6B6B6B] focus:outline-none focus:border-[#0A0A0A] transition-colors bg-white"
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAddFriend()
            }}
          />
          <button
            onClick={handleAddFriend}
            disabled={!email.trim() || addLoading}
            className="bg-[#0A0A0A] text-white px-6 py-2.5 text-sm font-mono tracking-widest uppercase disabled:opacity-40 hover:opacity-80 transition-opacity"
          >
            {addLoading ? '...' : 'Add'}
          </button>
        </div>
        {addMessage && (
          <p className={`text-sm mt-2 ${addMessage.isError ? 'text-red-600' : 'text-green-700'}`}>
            {addMessage.text}
          </p>
        )}
      </div>

      {/* Friend Requests */}
      {!requestsLoading && requests.length > 0 && (
        <div className="mb-8">
          <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-3">
            Friend Requests
          </p>
          <div className="space-y-3">
            {requests.map((req) => (
              <div key={req.friendshipId} className="border border-[#E5E5E5] p-4 flex items-center justify-between">
                <div>
                  <p className="font-serif text-sm text-[#0A0A0A]">{req.name}</p>
                  {req.sunSign && (
                    <p className="font-mono text-xs text-[#6B6B6B] mt-0.5">
                      {req.sunSign} / {req.moonSign} / {req.risingSign}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleRequest(req.friendshipId, 'accept')}
                    className="border border-[#0A0A0A] text-[#0A0A0A] px-3 py-1 text-xs font-mono tracking-widest uppercase hover:bg-[#0A0A0A] hover:text-white transition-colors"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => handleRequest(req.friendshipId, 'decline')}
                    className="border border-[#E5E5E5] text-[#6B6B6B] px-3 py-1 text-xs font-mono tracking-widest uppercase hover:bg-[#F7F7F7] transition-colors"
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Friends List */}
      <div className="border-t border-[#E5E5E5] pt-8">
        <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] mb-4">
          Friends
        </p>

        {friendsLoading && (
          <p className="font-mono text-xs tracking-widest uppercase text-[#6B6B6B] animate-pulse">
            Loading your circle...
          </p>
        )}

        {!friendsLoading && friends.length === 0 && (
          <p className="text-sm text-[#6B6B6B]">
            No friends yet. Add someone to your orbit.
          </p>
        )}

        <div className="space-y-3">
          {friends.map((friend) => (
            <Link
              key={friend.id}
              href={`/group/${friend.id}`}
              className="block border border-[#E5E5E5] p-4 hover:bg-[#F7F7F7] transition-colors"
            >
              <p className="font-serif text-base text-[#0A0A0A]">{friend.name}</p>
              {friend.sunSign && (
                <p className="font-mono text-xs text-[#6B6B6B] mt-1">
                  {friend.sunSign} / {friend.moonSign} / {friend.risingSign}
                </p>
              )}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
