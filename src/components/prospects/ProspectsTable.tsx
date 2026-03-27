'use client'

import { useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { STATUS_LABELS, STATUS_COLORS, GAP_LABELS } from '@/lib/constants'
import ProspectModal from './ProspectModal'
import type { Database, ProspectStatus } from '@/lib/types/database'

type Prospect = Database['public']['Tables']['prospects']['Row']

interface ProspectsTableProps {
  initialProspects: Prospect[]
  userId: string
}

function formatDate(d: string | null) {
  if (!d) return '—'
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(d))
}

function isOverdue(d: string | null, status: ProspectStatus) {
  if (!d || ['client', 'refus', 'sans_besoin'].includes(status)) return false
  return new Date(d) < new Date(new Date().toDateString())
}

function isDueToday(d: string | null, status: ProspectStatus) {
  if (!d || ['client', 'refus', 'sans_besoin'].includes(status)) return false
  return d === new Date().toISOString().split('T')[0]
}

export default function ProspectsTable({ initialProspects, userId }: ProspectsTableProps) {
  const supabase = createClient()
  const [prospects, setProspects] = useState<Prospect[]>(initialProspects)
  const [modalOpen, setModalOpen] = useState(false)
  const [editProspect, setEditProspect] = useState<Prospect | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<ProspectStatus | ''>('')

  const reload = useCallback(async () => {
    const { data } = await supabase
      .from('prospects')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    if (data) setProspects(data)
  }, [supabase, userId])

  async function handleDelete(id: string) {
    if (!confirm('Supprimer ce prospect ?')) return
    setDeletingId(id)
    await supabase.from('prospects').delete().eq('id', id)
    setProspects((prev) => prev.filter((p) => p.id !== id))
    setDeletingId(null)
  }

  function openNew() {
    setEditProspect(null)
    setModalOpen(true)
  }

  function openEdit(p: Prospect) {
    setEditProspect(p)
    setModalOpen(true)
  }

  const filtered = prospects.filter((p) => {
    const q = search.toLowerCase()
    const matchSearch =
      !q ||
      p.brand.toLowerCase().includes(q) ||
      (p.contact_name ?? '').toLowerCase().includes(q) ||
      (p.email ?? '').toLowerCase().includes(q)
    const matchStatus = !filterStatus || p.status === filterStatus
    return matchSearch && matchStatus
  })

  const statusOptions: Array<{ value: ProspectStatus | ''; label: string }> = [
    { value: '', label: 'Tous les statuts' },
    ...(['a_contacter', 'relance_j5', 'relance_j12', 'relance_j21', 'relance_j35', 'relance_j60', 'client', 'refus', 'sans_besoin'] as ProspectStatus[]).map(
      (s) => ({ value: s, label: STATUS_LABELS[s] })
    ),
  ]

  return (
    <div className="flex flex-col h-full">
      {/* Header toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-6 border-b border-gray-100">
        <div className="flex-1 flex items-center gap-3">
          <div className="relative flex-1 max-w-xs">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
            </svg>
            <input
              className="input pl-9"
              placeholder="Rechercher…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="input w-auto"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as ProspectStatus | '')}
          >
            {statusOptions.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
        <button onClick={openNew} className="btn-primary flex-shrink-0">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Nouveau prospect
        </button>
      </div>

      {/* Count */}
      <div className="px-6 py-2 text-xs text-gray-400">
        {filtered.length} prospect{filtered.length !== 1 ? 's' : ''}
      </div>

      {/* Table */}
      <div className="overflow-x-auto flex-1">
        <table className="w-full min-w-[900px]">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="table-th">Marque</th>
              <th className="table-th">Contact</th>
              <th className="table-th">Email</th>
              <th className="table-th">Gap détecté</th>
              <th className="table-th">Statut</th>
              <th className="table-th">Notes</th>
              <th className="table-th">Dernier contact</th>
              <th className="table-th">Prochaine relance</th>
              <th className="table-th w-20"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-16 text-center text-sm text-gray-400">
                  {search || filterStatus
                    ? 'Aucun résultat pour cette recherche.'
                    : 'Aucun prospect encore. Créez votre premier prospect !'}
                </td>
              </tr>
            )}
            {filtered.map((p) => {
              const overdue = isOverdue(p.next_followup_date, p.status)
              const dueToday = isDueToday(p.next_followup_date, p.status)
              return (
                <tr key={p.id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="table-td font-medium text-gray-900">
                    {p.brand}
                    {p.website && (
                      <a
                        href={p.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-1.5 text-gray-300 hover:text-brand-500 transition-colors"
                        title={p.website}
                      >
                        <svg className="inline w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                        </svg>
                      </a>
                    )}
                  </td>
                  <td className="table-td text-gray-600">{p.contact_name || '—'}</td>
                  <td className="table-td">
                    {p.email ? (
                      <a href={`mailto:${p.email}`} className="text-brand-600 hover:underline">
                        {p.email}
                      </a>
                    ) : '—'}
                  </td>
                  <td className="table-td text-gray-500 text-xs">
                    {p.gap ? GAP_LABELS[p.gap] : '—'}
                  </td>
                  <td className="table-td">
                    <span className={`badge ${STATUS_COLORS[p.status]}`}>
                      {STATUS_LABELS[p.status]}
                    </span>
                  </td>
                  <td className="table-td max-w-[180px]">
                    <p className="text-gray-500 text-xs truncate" title={p.notes ?? undefined}>
                      {p.notes || '—'}
                    </p>
                  </td>
                  <td className="table-td text-gray-500">{formatDate(p.last_contact_date)}</td>
                  <td className="table-td">
                    {p.next_followup_date ? (
                      <span className={`text-sm font-medium ${
                        overdue
                          ? 'text-red-600'
                          : dueToday
                          ? 'text-orange-600'
                          : 'text-gray-600'
                      }`}>
                        {overdue && (
                          <span className="mr-1" title="En retard">⚠️</span>
                        )}
                        {dueToday && (
                          <span className="mr-1" title="Aujourd'hui">🔔</span>
                        )}
                        {formatDate(p.next_followup_date)}
                      </span>
                    ) : '—'}
                  </td>
                  <td className="table-td">
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => openEdit(p)}
                        className="p-1.5 rounded-md text-gray-400 hover:text-brand-600 hover:bg-brand-50 transition-colors"
                        title="Modifier"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        disabled={deletingId === p.id}
                        className="p-1.5 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                        title="Supprimer"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <ProspectModal
          prospect={editProspect}
          userId={userId}
          onClose={() => setModalOpen(false)}
          onSaved={reload}
        />
      )}
    </div>
  )
}
