import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Group Orbit',
  description: 'Astrology for your crew',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0a0a0a] text-[#f5f5f0] antialiased">
        {children}
      </body>
    </html>
  )
}
