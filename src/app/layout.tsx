import type { Metadata } from 'next'
import { Fraunces, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google'
import './globals.css'

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  weight: ['300', '400', '500', '600', '700', '900'],
  style: ['normal', 'italic'],
})

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  weight: ['400', '500', '600', '700'],
})

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  weight: ['400', '500'],
})

export const metadata: Metadata = {
  title: 'VolunteerBridge — Find Local Volunteer & Community Work',
  description:
    'Connect with nearby organizations offering volunteer positions, paid community work, and skill-based engagements. Filter by city, work type, and compensation.',
  keywords: ['volunteer', 'community work', 'NGO', 'social good', 'local', 'India'],
  openGraph: {
    title: 'VolunteerBridge',
    description: 'Discover meaningful local volunteer and community work near you.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${plusJakarta.variable} ${jetbrains.variable}`}>
      <body className="font-body bg-cream-50 text-forest-900 antialiased">
        {children}
      </body>
    </html>
  )
}
