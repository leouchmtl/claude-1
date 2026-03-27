'use client'

import { useState } from 'react'

type TabId = 'domain' | 'linkedin' | 'verify'

interface DomainResult {
  domain: string
  organization: string
  emails: Array<{
    email: string
    first_name?: string
    last_name?: string
    position?: string
    confidence: number
  }>
}

interface LinkedinResult {
  email: string
  first_name?: string
  last_name?: string
  company?: string
  confidence?: number
}

interface VerifyResult {
  email: string
  status: string
  score: number
  disposable?: boolean
  webmail?: boolean
  mx_records?: boolean
  smtp_server?: boolean
  smtp_check?: boolean
}

function ConfidenceBadge({ score }: { score: number }) {
  const color = score >= 80 ? 'bg-green-100 text-green-700' : score >= 50 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
  return <span className={`badge ${color}`}>{score}%</span>
}

function VerifyStatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    valid: 'bg-green-100 text-green-700',
    invalid: 'bg-red-100 text-red-700',
    accept_all: 'bg-yellow-100 text-yellow-700',
    unknown: 'bg-gray-100 text-gray-600',
    webmail: 'bg-blue-100 text-blue-700',
    disposable: 'bg-orange-100 text-orange-700',
  }
  const labels: Record<string, string> = {
    valid: '✓ Valide',
    invalid: '✗ Invalide',
    accept_all: '⚠ Accept-all',
    unknown: '? Inconnu',
    webmail: 'Webmail',
    disposable: 'Jetable',
  }
  return <span className={`badge text-sm ${map[status] ?? 'bg-gray-100 text-gray-600'}`}>{labels[status] ?? status}</span>
}

export default function EnrichissementTool() {
  const [activeTab, setActiveTab] = useState<TabId>('domain')

  // Domain search
  const [domain, setDomain] = useState('')
  const [domainLoading, setDomainLoading] = useState(false)
  const [domainResult, setDomainResult] = useState<DomainResult | null>(null)
  const [domainError, setDomainError] = useState<string | null>(null)

  // LinkedIn
  const [linkedinUrl, setLinkedinUrl] = useState('')
  const [linkedinLoading, setLinkedinLoading] = useState(false)
  const [linkedinResult, setLinkedinResult] = useState<LinkedinResult | null>(null)
  const [linkedinError, setLinkedinError] = useState<string | null>(null)

  // Email verify
  const [verifyEmail, setVerifyEmail] = useState('')
  const [verifyLoading, setVerifyLoading] = useState(false)
  const [verifyResult, setVerifyResult] = useState<VerifyResult | null>(null)
  const [verifyError, setVerifyError] = useState<string | null>(null)

  // Copy helper
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null)
  async function copyEmail(email: string) {
    await navigator.clipboard.writeText(email)
    setCopiedEmail(email)
    setTimeout(() => setCopiedEmail(null), 2000)
  }

  async function handleDomainSearch(e: React.FormEvent) {
    e.preventDefault()
    setDomainError(null)
    setDomainResult(null)
    setDomainLoading(true)
    const res = await fetch(`/api/enrichissement/domain?domain=${encodeURIComponent(domain)}`)
    const json = await res.json()
    if (!res.ok) setDomainError(json.error)
    else setDomainResult(json)
    setDomainLoading(false)
  }

  async function handleLinkedinSearch(e: React.FormEvent) {
    e.preventDefault()
    setLinkedinError(null)
    setLinkedinResult(null)
    setLinkedinLoading(true)
    const res = await fetch(`/api/enrichissement/linkedin?url=${encodeURIComponent(linkedinUrl)}`)
    const json = await res.json()
    if (!res.ok) setLinkedinError(json.error)
    else setLinkedinResult(json)
    setLinkedinLoading(false)
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault()
    setVerifyError(null)
    setVerifyResult(null)
    setVerifyLoading(true)
    const res = await fetch(`/api/enrichissement/verify?email=${encodeURIComponent(verifyEmail)}`)
    const json = await res.json()
    if (!res.ok) setVerifyError(json.error)
    else setVerifyResult(json)
    setVerifyLoading(false)
  }

  const tabs: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
    {
      id: 'domain',
      label: 'Recherche par domaine',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418" />
        </svg>
      ),
    },
    {
      id: 'linkedin',
      label: 'LinkedIn → Email',
      icon: (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
        </svg>
      ),
    },
    {
      id: 'verify',
      label: 'Vérification email',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
      ),
    },
  ]

  return (
    <div className="p-6 max-w-3xl space-y-6">
      {/* Tabs */}
      <div className="card overflow-hidden">
        <div className="flex border-b border-gray-100">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-2 px-5 py-3.5 text-sm font-medium transition-colors border-b-2 ${
                activeTab === t.id
                  ? 'border-brand-600 text-brand-700 bg-brand-50/40'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {t.icon}
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* Domain search */}
          {activeTab === 'domain' && (
            <div className="space-y-5">
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Trouver des emails depuis un domaine</h3>
                <p className="text-sm text-gray-500">Utilise Hunter.io pour lister les emails associés à un nom de domaine.</p>
              </div>
              <form onSubmit={handleDomainSearch} className="flex gap-3">
                <input
                  className="input flex-1"
                  placeholder="ex: sezane.com"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  required
                />
                <button type="submit" className="btn-primary flex-shrink-0" disabled={domainLoading}>
                  {domainLoading ? 'Recherche…' : 'Rechercher'}
                </button>
              </form>
              {domainError && (
                <div className="p-3 bg-red-50 border border-red-100 rounded-lg text-sm text-red-700">{domainError}</div>
              )}
              {domainResult && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900">{domainResult.organization || domainResult.domain}</span>
                    <span className="badge bg-gray-100 text-gray-600">{domainResult.emails.length} email{domainResult.emails.length !== 1 ? 's' : ''}</span>
                  </div>
                  <div className="divide-y divide-gray-50 border border-gray-100 rounded-lg overflow-hidden">
                    {domainResult.emails.map((e) => (
                      <div key={e.email} className="flex items-center justify-between px-4 py-3 hover:bg-gray-50">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{e.email}</p>
                          {(e.first_name || e.last_name) && (
                            <p className="text-xs text-gray-500">
                              {[e.first_name, e.last_name].filter(Boolean).join(' ')}
                              {e.position && <span className="ml-1 text-gray-400">— {e.position}</span>}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <ConfidenceBadge score={e.confidence} />
                          <button
                            onClick={() => copyEmail(e.email)}
                            className="text-gray-400 hover:text-brand-600 transition-colors"
                            title="Copier"
                          >
                            {copiedEmail === e.email ? (
                              <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            ) : (
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2m-6 12h8a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2z" />
                              </svg>
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* LinkedIn */}
          {activeTab === 'linkedin' && (
            <div className="space-y-5">
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Trouver un email depuis LinkedIn</h3>
                <p className="text-sm text-gray-500">Utilise Prospeo pour retrouver l'email pro d'un profil LinkedIn.</p>
              </div>
              <form onSubmit={handleLinkedinSearch} className="flex gap-3">
                <input
                  className="input flex-1"
                  placeholder="https://linkedin.com/in/prenom-nom"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  required
                />
                <button type="submit" className="btn-primary flex-shrink-0" disabled={linkedinLoading}>
                  {linkedinLoading ? 'Recherche…' : 'Rechercher'}
                </button>
              </form>
              {linkedinError && (
                <div className="p-3 bg-red-50 border border-red-100 rounded-lg text-sm text-red-700">{linkedinError}</div>
              )}
              {linkedinResult && (
                <div className="border border-gray-100 rounded-lg p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">{linkedinResult.email}</p>
                      {(linkedinResult.first_name || linkedinResult.last_name) && (
                        <p className="text-sm text-gray-500">
                          {[linkedinResult.first_name, linkedinResult.last_name].filter(Boolean).join(' ')}
                          {linkedinResult.company && <span className="ml-1 text-gray-400">— {linkedinResult.company}</span>}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {linkedinResult.confidence != null && <ConfidenceBadge score={linkedinResult.confidence} />}
                      <button onClick={() => copyEmail(linkedinResult.email)} className="btn-secondary text-xs">
                        {copiedEmail === linkedinResult.email ? '✓ Copié' : 'Copier'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Verify */}
          {activeTab === 'verify' && (
            <div className="space-y-5">
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Vérifier la validité d'un email</h3>
                <p className="text-sm text-gray-500">Vérifie si un email existe et peut recevoir des messages (Hunter.io verify).</p>
              </div>
              <form onSubmit={handleVerify} className="flex gap-3">
                <input
                  type="email"
                  className="input flex-1"
                  placeholder="contact@marque.com"
                  value={verifyEmail}
                  onChange={(e) => setVerifyEmail(e.target.value)}
                  required
                />
                <button type="submit" className="btn-primary flex-shrink-0" disabled={verifyLoading}>
                  {verifyLoading ? 'Vérification…' : 'Vérifier'}
                </button>
              </form>
              {verifyError && (
                <div className="p-3 bg-red-50 border border-red-100 rounded-lg text-sm text-red-700">{verifyError}</div>
              )}
              {verifyResult && (
                <div className="border border-gray-100 rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900">{verifyResult.email}</span>
                    <VerifyStatusBadge status={verifyResult.status} />
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className={verifyResult.mx_records ? 'text-green-500' : 'text-red-400'}>
                        {verifyResult.mx_records ? '✓' : '✗'}
                      </span>
                      <span className="text-gray-600">Enregistrements MX</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={verifyResult.smtp_server ? 'text-green-500' : 'text-red-400'}>
                        {verifyResult.smtp_server ? '✓' : '✗'}
                      </span>
                      <span className="text-gray-600">Serveur SMTP</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={verifyResult.smtp_check ? 'text-green-500' : 'text-red-400'}>
                        {verifyResult.smtp_check ? '✓' : '✗'}
                      </span>
                      <span className="text-gray-600">Vérification SMTP</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={!verifyResult.disposable ? 'text-green-500' : 'text-red-400'}>
                        {!verifyResult.disposable ? '✓' : '✗'}
                      </span>
                      <span className="text-gray-600">Non jetable</span>
                    </div>
                  </div>
                  {verifyResult.score != null && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500">Score de confiance :</span>
                      <ConfidenceBadge score={verifyResult.score} />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* API config notice */}
      <div className="card p-4 flex items-start gap-3">
        <svg className="w-5 h-5 text-brand-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
        </svg>
        <div className="text-sm text-gray-600">
          <p className="font-medium text-gray-800 mb-1">Configuration requise</p>
          <p>Ajoutez vos clés API dans le fichier <code className="bg-gray-100 px-1 rounded text-xs">.env.local</code> :</p>
          <ul className="mt-1 space-y-0.5 text-xs text-gray-500">
            <li><code className="bg-gray-100 px-1 rounded">HUNTER_API_KEY</code> — Domaine + vérification (hunter.io)</li>
            <li><code className="bg-gray-100 px-1 rounded">PROSPEO_API_KEY</code> — LinkedIn finder (prospeo.io)</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
