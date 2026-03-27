import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const email = req.nextUrl.searchParams.get('email')
  if (!email) return NextResponse.json({ error: 'Email requis' }, { status: 400 })

  const apiKey = process.env.HUNTER_API_KEY
  if (!apiKey) return NextResponse.json({ error: 'Clé API Hunter.io non configurée' }, { status: 503 })

  const url = `https://api.hunter.io/v2/email-verifier?email=${encodeURIComponent(email)}&api_key=${apiKey}`
  const res = await fetch(url)
  const json = await res.json()

  if (!res.ok) {
    return NextResponse.json({ error: json.errors?.[0]?.details ?? 'Erreur Hunter.io' }, { status: res.status })
  }

  return NextResponse.json({
    email: json.data?.email,
    status: json.data?.status,        // valid / invalid / accept_all / webmail / disposable / unknown
    score: json.data?.score,
    regexp: json.data?.regexp,
    gibberish: json.data?.gibberish,
    disposable: json.data?.disposable,
    webmail: json.data?.webmail,
    mx_records: json.data?.mx_records,
    smtp_server: json.data?.smtp_server,
    smtp_check: json.data?.smtp_check,
  })
}
