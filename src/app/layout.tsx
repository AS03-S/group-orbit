import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Group Orbit',
  description: 'Astrology for your group',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-[#0A0A0A] antialiased">
        {children}
      </body>
    </html>
  )
}
