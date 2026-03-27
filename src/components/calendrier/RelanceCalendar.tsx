'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { STATUS_LABELS, STATUS_COLORS, STATUS_ORDER, STATUS_DELAY_DAYS } from '@/lib/constants'
import type { Database, ProspectStatus } from '@/lib/types/database'

type Prospect = Database['public']['Tables']['prospects']['Row']

interface RelanceCalendarProps {
  initialProspects: Prospect[]
  userId: string
}

function formatDate(d: string | null) {
  if (!d) return '—'
  return new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(d))
}

function formatDateShort(d: string | null) {
  if (!d) return '—'
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit', year: '2-digit' }).format(new Date(d))
}

function getToday() {
  return new Date().toISOString().split('T')[0]
}

function isOverdue(d: string | null) {
  if (!d) return false
  return d < getToday()
}

function isDueToday(d: string | null) {
  return d === getToday()
}

const ACTIVE_STATUSES: ProspectStatus[] = ['a_contacter', 'relance_j5', 'relance_j12', 'relance_j21', 'relance_j35', 'relance_j60']

export default function RelanceCalendar({ initialProspects, userId }: RelanceCalendarProps) {
  const supabase = createClient()
  const [prospects, setProspects] = useState<Prospect[]>(initialProspects)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [view, setView] = useState<'today' | 'upcoming' | 'all'>('today')

  async function advanceStatus(prospect: Prospect) {
    const currentIndex = STATUS_ORDER.indexOf(prospect.status)
    const activeEnd = STATUS_ORDER.indexOf('relance_j60')
    if (currentIndex >= activeEnd) return

    const nextStatus = STATUS_ORDER[currentIndex + 1] as ProspectStatus
    const delay = STATUS_DELAY_DAYS[nextStatus]
    const today = getToday()
    const nextDate = delay
      ? (() => {
          const d = new Date()
          d.setDate(d.getDate() + delay)
          return d.toISOString().split('T')[0]
        })()
      : null

    setUpdatingId(prospect.id)
    const { error } = await supabase
      .from('prospects')
      .update({
        status: nextStatus,
        last_contact_date: today,
        next_followup_date: nextDate,
      })
      .eq('id', prospect.id)

    if (!error) {
      setProspects((prev) =>
        prev.map((p) =>
          p.id === prospect.id
            ? { ...p, status: nextStatus, last_contact_date: today, next_followup_date: nextDate }
            : p
        )
      )
    }
    setUpdatingId(null)
  }

  async function markNoNeed(prospect: Prospect, status: 'refus' | 'sans_besoin' | 'client') {
    setUpdatingId(prospect.id)
    await supabase
      .from('prospects')
      .update({ status, next_followup_date: null })
      .eq('id', prospect.id)
    setProspects((prev) =>
      prev.map((p) =>
        p.id === prospect.id ? { ...p, status, next_followup_date: null } : p
      )
    )
    setUpdatingId(null)
  }

  // Filter active prospects only
  const active = prospects.filter((p) => ACTIVE_STATUSES.includes(p.status))

  const today = getToday()
  const todayProspects = active.filter((p) => p.next_followup_date && p.next_followup_date <= today)
  const upcomingProspects = active
    .filter((p) => p.next_followup_date && p.next_followup_date > today)
    .sort((a, b) => (a.next_followup_date ?? '').localeCompare(b.next_followup_date ?? ''))

  const displayList =
    view === 'today'
      ? todayProspects
      : view === 'upcoming'
      ? upcomingProspects
      : [...todayProspects, ...upcomingProspects]

  return (
    <div className="p-6 max-w-4xl space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        <div
          className={`card p-4 cursor-pointer transition-shadow hover:shadow-md ${view === 'today' ? 'ring-2 ring-brand-500' : ''}`}
          onClick={() => setView('today')}
        >
          <p className="text-2xl font-bold text-red-600">{todayProspects.length}</p>
          <p className="text-sm text-gray-500 mt-0.5">À contacter aujourd'hui</p>
          {todayProspects.filter((p) => isOverdue(p.next_followup_date)).length > 0 && (
            <p className="text-xs text-red-500 mt-1">
              dont {todayProspects.filter((p) => isOverdue(p.next_followup_date)).length} en retard
            </p>
          )}
        </div>
        <div
          className={`card p-4 cursor-pointer transition-shadow hover:shadow-md ${view === 'upcoming' ? 'ring-2 ring-brand-500' : ''}`}
          onClick={() => setView('upcoming')}
        >
          <p className="text-2xl font-bold text-brand-600">{upcomingProspects.length}</p>
          <p className="text-sm text-gray-500 mt-0.5">À venir</p>
        </div>
        <div
          className={`card p-4 cursor-pointer transition-shadow hover:shadow-md ${view === 'all' ? 'ring-2 ring-brand-500' : ''}`}
          onClick={() => setView('all')}
        >
          <p className="text-2xl font-bold text-gray-700">{active.length}</p>
          <p className="text-sm text-gray-500 mt-0.5">Total actifs</p>
        </div>
      </div>

      {/* List */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
          <h2 className="font-semibold text-gray-900 text-sm">
            {view === 'today' ? "Relances du jour" : view === 'upcoming' ? "Prochaines relances" : "Toutes les relances actives"}
          </h2>
          <span className="badge bg-gray-100 text-gray-600">{displayList.length}</span>
        </div>

        {displayList.length === 0 ? (
          <div className="px-5 py-12 text-center text-sm text-gray-400">
            {view === 'today'
              ? 'Aucune relance à effectuer aujourd\'hui. Profitez-en !'
              : 'Aucune relance à venir pour le moment.'}
          </div>
        ) : (
          <ul className="divide-y divide-gray-50">
            {displayList.map((p) => {
              const overdue = isOverdue(p.next_followup_date)
              const dueToday = isDueToday(p.next_followup_date)
              const canAdvance = ACTIVE_STATUSES.indexOf(p.status) < ACTIVE_STATUSES.length - 1

              return (
                <li key={p.id} className="px-5 py-4 flex items-start gap-4">
                  {/* Date indicator */}
                  <div className={`flex-shrink-0 w-2 h-2 rounded-full mt-2 ${
                    overdue ? 'bg-red-500' : dueToday ? 'bg-orange-400' : 'bg-blue-400'
                  }`} />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-gray-900 text-sm">{p.brand}</span>
                      {p.contact_name && (
                        <span className="text-gray-500 text-sm">— {p.contact_name}</span>
                      )}
                      <span className={`badge ${STATUS_COLORS[p.status]}`}>
                        {STATUS_LABELS[p.status]}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      <span className={`text-xs ${overdue ? 'text-red-600 font-semibold' : 'text-gray-500'}`}>
                        {overdue && '⚠️ En retard — '}
                        {p.next_followup_date ? formatDate(p.next_followup_date) : '—'}
                      </span>
                      {p.email && (
                        <a href={`mailto:${p.email}`} className="text-xs text-brand-600 hover:underline">
                          {p.email}
                        </a>
                      )}
                    </div>
                    {p.notes && (
                      <p className="text-xs text-gray-400 mt-0.5 truncate">{p.notes}</p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {canAdvance && (
                      <button
                        onClick={() => advanceStatus(p)}
                        disabled={updatingId === p.id}
                        className="btn-primary text-xs px-3 py-1.5"
                        title="Marquer comme contacté → statut suivant"
                      >
                        {updatingId === p.id ? '…' : 'Contacté ✓'}
                      </button>
                    )}
                    <div className="relative group">
                      <button className="btn-secondary text-xs px-2 py-1.5">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM12.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM18.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
                        </svg>
                      </button>
                      <div className="absolute right-0 top-8 bg-white border border-gray-100 rounded-lg shadow-lg py-1 z-10 w-36 hidden group-hover:block">
                        <button
                          onClick={() => markNoNeed(p, 'client')}
                          className="w-full text-left px-3 py-2 text-xs text-green-700 hover:bg-green-50"
                        >
                          ✅ Devenu client
                        </button>
                        <button
                          onClick={() => markNoNeed(p, 'refus')}
                          className="w-full text-left px-3 py-2 text-xs text-red-600 hover:bg-red-50"
                        >
                          ❌ Refus
                        </button>
                        <button
                          onClick={() => markNoNeed(p, 'sans_besoin')}
                          className="w-full text-left px-3 py-2 text-xs text-gray-600 hover:bg-gray-50"
                        >
                          ⛔ Sans besoin
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {/* Upcoming 7 days mini-calendar */}
      {view !== 'today' && upcomingProspects.length > 0 && (
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Aperçu — 30 prochains jours</h3>
          <div className="space-y-2">
            {(() => {
              const grouped: Record<string, Prospect[]> = {}
              upcomingProspects.forEach((p) => {
                const key = p.next_followup_date ?? 'unknown'
                if (!grouped[key]) grouped[key] = []
                grouped[key].push(p)
              })
              return Object.entries(grouped).slice(0, 10).map(([date, items]) => (
                <div key={date} className="flex items-start gap-4 text-sm">
                  <span className="w-28 flex-shrink-0 text-xs text-gray-500 pt-0.5">
                    {formatDate(date)}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {items.map((p) => (
                      <span key={p.id} className="badge bg-brand-50 text-brand-700">
                        {p.brand}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            })()}
          </div>
        </div>
      )}
    </div>
  )
}
