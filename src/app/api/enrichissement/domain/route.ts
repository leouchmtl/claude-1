import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const domain = req.nextUrl.searchParams.get('domain')
  if (!domain) return NextResponse.json({ error: 'Domaine requis' }, { status: 400 })

  const apiKey = process.env.HUNTER_API_KEY
  if (!apiKey) return NextResponse.json({ error: 'Clé API Hunter.io non configurée' }, { status: 503 })

  const url = `https://api.hunter.io/v2/domain-search?domain=${encodeURIComponent(domain)}&api_key=${apiKey}&limit=10`
  const res = await fetch(url)
  const json = await res.json()

  if (!res.ok) {
    return NextResponse.json({ error: json.errors?.[0]?.details ?? 'Erreur Hunter.io' }, { status: res.status })
  }

  return NextResponse.json({
    domain: json.data?.domain,
    organization: json.data?.organization,
    emails: (json.data?.emails ?? []).map((e: { value: string; first_name?: string; last_name?: string; position?: string; confidence: number }) => ({
      email: e.value,
      first_name: e.first_name,
      last_name: e.last_name,
      position: e.position,
      confidence: e.confidence,
    })),
  })
}
