'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { ALL_GAPS, GAP_LABELS } from '@/lib/constants'
import { generateEmailVariants } from '@/lib/emailTemplates'
import type { CrmGap } from '@/lib/types/database'

interface EmailGeneratorProps {
  userId: string
  prospects?: Array<{ id: string; brand: string; contact_name: string | null; gap: CrmGap | null }>
}

export default function EmailGenerator({ userId, prospects = [] }: EmailGeneratorProps) {
  const supabase = createClient()

  const [brand, setBrand] = useState('')
  const [contact, setContact] = useState('')
  const [gap, setGap] = useState<CrmGap | ''>('')
  const [prospectId, setProspectId] = useState<string | ''>('')
  const [variants, setVariants] = useState<Array<{ subject: string; body: string }>>([])
  const [generated, setGenerated] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null)
  const [activeTab, setActiveTab] = useState(0)

  function handleProspectSelect(id: string) {
    setProspectId(id)
    if (!id) return
    const p = prospects.find((x) => x.id === id)
    if (p) {
      setBrand(p.brand)
      if (p.contact_name) setContact(p.contact_name)
      if (p.gap) setGap(p.gap)
    }
  }

  function handleGenerate(e: React.FormEvent) {
    e.preventDefault()
    if (!brand.trim() || !gap) return
    const result = generateEmailVariants({
      brand: brand.trim(),
      contact: contact.trim() || 'Madame, Monsieur',
      gap: gap as CrmGap,
    })
    setVariants(result)
    setGenerated(true)
    setActiveTab(0)
    setSaved(false)
  }

  async function handleSave() {
    if (!variants.length) return
    setSaving(true)
    const inserts = variants.map((v, i) => ({
      user_id: userId,
      prospect_id: prospectId || null,
      variant_number: i + 1,
      brand: brand.trim(),
      contact_name: contact.trim() || null,
      gap: gap as CrmGap,
      content: v.body,
      subject: v.subject,
    }))
    await supabase.from('email_variants').insert(inserts)
    setSaved(true)
    setSaving(false)
  }

  async function handleCopy(idx: number) {
    const v = variants[idx]
    const text = `Objet : ${v.subject}\n\n${v.body}`
    await navigator.clipboard.writeText(text)
    setCopiedIdx(idx)
    setTimeout(() => setCopiedIdx(null), 2000)
  }

  return (
    <div className="p-6 space-y-6 max-w-4xl">
      {/* Form */}
      <div className="card p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Paramètres de génération</h2>
        <form onSubmit={handleGenerate} className="space-y-4">
          {prospects.length > 0 && (
            <div>
              <label className="label">Importer depuis un prospect</label>
              <select
                className="input"
                value={prospectId}
                onChange={(e) => handleProspectSelect(e.target.value)}
              >
                <option value="">— Saisir manuellement —</option>
                {prospects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.brand}{p.contact_name ? ` — ${p.contact_name}` : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Nom de la marque <span className="text-red-500">*</span></label>
              <input
                className="input"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="ex: Rouje"
                required
              />
            </div>
            <div>
              <label className="label">Nom du contact</label>
              <input
                className="input"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="ex: Sophie"
              />
            </div>
          </div>

          <div>
            <label className="label">Gap CRM détecté <span className="text-red-500">*</span></label>
            <select
              className="input"
              value={gap}
              onChange={(e) => setGap(e.target.value as CrmGap | '')}
              required
            >
              <option value="">— Sélectionner le gap —</option>
              {ALL_GAPS.map((g) => (
                <option key={g} value={g}>{GAP_LABELS[g]}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3">
            <button type="submit" className="btn-primary" disabled={!brand.trim() || !gap}>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09Z" />
              </svg>
              Générer les 6 variantes
            </button>
            {generated && !saved && (
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="btn-secondary"
              >
                {saving ? 'Sauvegarde…' : 'Sauvegarder les variantes'}
              </button>
            )}
            {saved && (
              <span className="text-sm text-green-600 font-medium flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Variantes sauvegardées
              </span>
            )}
          </div>
        </form>
      </div>

      {/* Results */}
      {generated && variants.length > 0 && (
        <div className="card overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-gray-100 overflow-x-auto">
            {variants.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveTab(i)}
                className={`flex-shrink-0 px-4 py-3 text-sm font-medium transition-colors border-b-2 ${
                  activeTab === i
                    ? 'border-brand-600 text-brand-700'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Variante {i + 1}
              </button>
            ))}
          </div>

          {/* Active variant */}
          {variants[activeTab] && (
            <div className="p-6">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <p className="text-xs text-gray-400 uppercase font-semibold tracking-wide mb-1">Objet</p>
                  <p className="text-sm font-medium text-gray-900">{variants[activeTab].subject}</p>
                </div>
                <button
                  onClick={() => handleCopy(activeTab)}
                  className="btn-secondary flex-shrink-0 text-xs"
                >
                  {copiedIdx === activeTab ? (
                    <>
                      <svg className="w-3.5 h-3.5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                      Copié !
                    </>
                  ) : (
                    <>
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75" />
                      </svg>
                      Copier
                    </>
                  )}
                </button>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans leading-relaxed">
                  {variants[activeTab].body}
                </pre>
              </div>
            </div>
          )}

          {/* All variants grid for quick overview */}
          <div className="px-6 pb-6">
            <p className="text-xs text-gray-400 uppercase font-semibold tracking-wide mb-3">Vue rapide — tous les objets</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {variants.map((v, i) => (
                <button
                  key={i}
                  onClick={() => setActiveTab(i)}
                  className={`text-left p-3 rounded-lg border text-sm transition-colors ${
                    activeTab === i
                      ? 'border-brand-200 bg-brand-50 text-brand-800'
                      : 'border-gray-100 hover:border-gray-200 text-gray-600'
                  }`}
                >
                  <span className="font-medium text-xs text-gray-400 block mb-0.5">V{i + 1}</span>
                  {v.subject}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
