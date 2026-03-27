'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Database } from '@/lib/types/database'

type KPI = Database['public']['Tables']['kpis']['Row']

interface KPIFormProps {
  userId: string
  existing?: KPI | null
  month: string
  onSaved: (kpi: KPI) => void
}

export default function KPIForm({ userId, existing, month, onSaved }: KPIFormProps) {
  const supabase = createClient()
  const [emailsSent, setEmailsSent] = useState(existing?.emails_sent?.toString() ?? '0')
  const [openRate, setOpenRate] = useState(existing?.open_rate?.toString() ?? '')
  const [replyRate, setReplyRate] = useState(existing?.reply_rate?.toString() ?? '')
  const [convRate, setConvRate] = useState(existing?.conversion_rate?.toString() ?? '')
  const [revenue, setRevenue] = useState(existing?.revenue_pipeline?.toString() ?? '0')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)

    const payload = {
      user_id: userId,
      month,
      emails_sent: parseInt(emailsSent) || 0,
      open_rate: openRate ? parseFloat(openRate) : null,
      reply_rate: replyRate ? parseFloat(replyRate) : null,
      conversion_rate: convRate ? parseFloat(convRate) : null,
      revenue_pipeline: parseFloat(revenue) || 0,
    }

    if (existing) {
      const { data, error } = await supabase
        .from('kpis')
        .update(payload)
        .eq('id', existing.id)
        .select()
        .single()
      if (!error && data) onSaved(data)
    } else {
      const { data, error } = await supabase
        .from('kpis')
        .insert(payload)
        .select()
        .single()
      if (!error && data) onSaved(data)
    }

    setSaved(true)
    setSaving(false)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-2 sm:grid-cols-3 gap-4">
      <div>
        <label className="label">Emails envoyés</label>
        <input
          type="number"
          min="0"
          className="input"
          value={emailsSent}
          onChange={(e) => setEmailsSent(e.target.value)}
        />
      </div>
      <div>
        <label className="label">Taux d'ouverture (%)</label>
        <input
          type="number"
          min="0"
          max="100"
          step="0.1"
          className="input"
          placeholder="ex: 28.5"
          value={openRate}
          onChange={(e) => setOpenRate(e.target.value)}
        />
      </div>
      <div>
        <label className="label">Taux de réponse (%)</label>
        <input
          type="number"
          min="0"
          max="100"
          step="0.1"
          className="input"
          placeholder="ex: 12"
          value={replyRate}
          onChange={(e) => setReplyRate(e.target.value)}
        />
      </div>
      <div>
        <label className="label">Taux de conversion (%)</label>
        <input
          type="number"
          min="0"
          max="100"
          step="0.1"
          className="input"
          placeholder="ex: 4"
          value={convRate}
          onChange={(e) => setConvRate(e.target.value)}
        />
      </div>
      <div>
        <label className="label">CA pipeline (€)</label>
        <input
          type="number"
          min="0"
          step="100"
          className="input"
          placeholder="ex: 15000"
          value={revenue}
          onChange={(e) => setRevenue(e.target.value)}
        />
      </div>
      <div className="flex items-end">
        <button type="submit" className="btn-primary w-full justify-center" disabled={saving}>
          {saving ? 'Enregistrement…' : saved ? '✓ Sauvegardé' : 'Enregistrer'}
        </button>
      </div>
    </form>
  )
}
