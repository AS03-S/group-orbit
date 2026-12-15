'use client'

import { useRouter } from 'next/navigation'

export default function LogoutButton() {
  const router = useRouter()

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }

  return (
    <button
      onClick={handleLogout}
      className="font-mono text-xs tracking-widest uppercase text-[#555550] hover:text-[#f5f5f0] transition-colors"
    >
      Sign Out
    </button>
  )
}
