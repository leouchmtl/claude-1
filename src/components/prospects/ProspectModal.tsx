'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { STATUS_LABELS, STATUS_ORDER, GAP_LABELS, ALL_GAPS, STATUS_DELAY_DAYS } from '@/lib/constants'
import type { Database, ProspectStatus, CrmGap } from '@/lib/types/database'

type Prospect = Database['public']['Tables']['prospects']['Row']

interface ProspectModalProps {
  prospect?: Prospect | null
  userId: string
  onClose: () => void
  onSaved: () => void
}

function computeNextFollowup(status: ProspectStatus): string | null {
  const delay = STATUS_DELAY_DAYS[status]
  if (delay == null) return null
  const d = new Date()
  d.setDate(d.getDate() + delay)
  return d.toISOString().split('T')[0]
}

export default function ProspectModal({ prospect, userId, onClose, onSaved }: ProspectModalProps) {
  const isEdit = !!prospect
  const supabase = createClient()

  const [brand, setBrand] = useState(prospect?.brand ?? '')
  const [contactName, setContactName] = useState(prospect?.contact_name ?? '')
  const [email, setEmail] = useState(prospect?.email ?? '')
  const [website, setWebsite] = useState(prospect?.website ?? '')
  const [linkedinUrl, setLinkedinUrl] = useState(prospect?.linkedin_url ?? '')
  const [gap, setGap] = useState<CrmGap | ''>(prospect?.gap ?? '')
  const [status, setStatus] = useState<ProspectStatus>(prospect?.status ?? 'a_contacter')
  const [notes, setNotes] = useState(prospect?.notes ?? '')
  const [lastContactDate, setLastContactDate] = useState(prospect?.last_contact_date ?? '')
  const [nextFollowupDate, setNextFollowupDate] = useState(
    prospect?.next_followup_date ?? computeNextFollowup('a_contacter') ?? ''
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Auto-compute next follow-up when status changes
  useEffect(() => {
    const computed = computeNextFollowup(status)
    if (computed) setNextFollowupDate(computed)
    else setNextFollowupDate('')
  }, [status])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!brand.trim()) { setError('La marque est requise.'); return }
    setError(null)
    setSaving(true)

    const payload = {
      brand: brand.trim(),
      contact_name: contactName.trim() || null,
      email: email.trim() || null,
      website: website.trim() || null,
      linkedin_url: linkedinUrl.trim() || null,
      gap: (gap || null) as CrmGap | null,
      status,
      notes: notes.trim() || null,
      last_contact_date: lastContactDate || null,
      next_followup_date: nextFollowupDate || null,
    }

    if (isEdit) {
      const { error } = await supabase
        .from('prospects')
        .update(payload)
        .eq('id', prospect!.id)
      if (error) { setError(error.message); setSaving(false); return }
    } else {
      const { error } = await supabase
        .from('prospects')
        .insert({ ...payload, user_id: userId })
      if (error) { setError(error.message); setSaving(false); return }
    }

    onSaved()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">
            {isEdit ? 'Modifier le prospect' : 'Nouveau prospect'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Marque <span className="text-red-500">*</span></label>
              <input
                className="input"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="ex: Maison Margiela"
                required
              />
            </div>
            <div>
              <label className="label">Nom du contact</label>
              <input
                className="input"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="ex: Sophie Martin"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Email</label>
              <input
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contact@marque.com"
              />
            </div>
            <div>
              <label className="label">Site web</label>
              <input
                className="input"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://marque.com"
              />
            </div>
          </div>

          <div>
            <label className="label">URL LinkedIn</label>
            <input
              className="input"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              placeholder="https://linkedin.com/in/..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Gap CRM détecté</label>
              <select
                className="input"
                value={gap}
                onChange={(e) => setGap(e.target.value as CrmGap | '')}
              >
                <option value="">— Sélectionner —</option>
                {ALL_GAPS.map((g) => (
                  <option key={g} value={g}>{GAP_LABELS[g]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Statut</label>
              <select
                className="input"
                value={status}
                onChange={(e) => setStatus(e.target.value as ProspectStatus)}
              >
                {STATUS_ORDER.map((s) => (
                  <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Date dernier contact</label>
              <input
                type="date"
                className="input"
                value={lastContactDate}
                onChange={(e) => setLastContactDate(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Prochaine relance</label>
              <input
                type="date"
                className="input"
                value={nextFollowupDate}
                onChange={(e) => setNextFollowupDate(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="label">Notes</label>
            <textarea
              className="input resize-none"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Infos complémentaires, contexte, objections…"
            />
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-100 rounded-lg text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Annuler
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Enregistrement…' : isEdit ? 'Mettre à jour' : 'Créer le prospect'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
