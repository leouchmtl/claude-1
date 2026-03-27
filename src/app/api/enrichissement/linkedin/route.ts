import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const linkedinUrl = req.nextUrl.searchParams.get('url')
  if (!linkedinUrl) return NextResponse.json({ error: 'URL LinkedIn requise' }, { status: 400 })

  const apiKey = process.env.PROSPEO_API_KEY
  if (!apiKey) return NextResponse.json({ error: 'Clé API Prospeo non configurée' }, { status: 503 })

  const res = await fetch('https://api.prospeo.io/linkedin-email-finder', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-KEY': apiKey,
    },
    body: JSON.stringify({ url: linkedinUrl }),
  })

  const json = await res.json()

  if (!res.ok || !json.response?.email) {
    return NextResponse.json(
      { error: json.error ?? 'Email non trouvé via Prospeo' },
      { status: res.ok ? 404 : res.status }
    )
  }

  return NextResponse.json({
    email: json.response.email,
    first_name: json.response.first_name,
    last_name: json.response.last_name,
    company: json.response.company,
    confidence: json.response.email_confidence,
  })
}
