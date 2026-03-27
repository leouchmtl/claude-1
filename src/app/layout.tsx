import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'KlavioPro – Prospection Klaviyo Freelance',
  description: 'Outil de prospection SaaS pour freelances Klaviyo. CRM, emails froids, calendrier de relance et enrichissement de contacts.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body className="bg-gray-50 text-gray-900 min-h-screen">
        {children}
      </body>
    </html>
  )
}
