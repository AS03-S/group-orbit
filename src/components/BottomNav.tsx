'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, User, MessageCircle, Users, Settings } from 'lucide-react'

const tabs = [
  { href: '/home', label: 'Home', icon: Home },
  { href: '/you', label: 'You', icon: User },
  { href: '/void', label: 'Void', icon: MessageCircle },
  { href: '/group', label: 'Group', icon: Users },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#E5E5E5] z-50">
      <div className="flex justify-around items-center h-16 max-w-lg mx-auto">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center gap-1 px-3 py-2 transition-colors ${
                active ? 'text-[#0A0A0A]' : 'text-[#6B6B6B]'
              }`}
            >
              <Icon size={20} strokeWidth={active ? 2 : 1.5} />
              <span className="font-mono text-[10px] tracking-widest uppercase">{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
