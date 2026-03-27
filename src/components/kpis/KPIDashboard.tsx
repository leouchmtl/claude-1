'use client'

import { useState } from 'react'
import KPIForm from './KPIForm'
import type { Database } from '@/lib/types/database'

type KPI = Database['public']['Tables']['kpis']['Row']

interface KPIDashboardProps {
  userId: string
  initialKpis: KPI[]
  prospectStats: {
    total: number
    clients: number
    active: number
    refused: number
  }
}

function formatEur(n: number) {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n)
}

function formatPct(n: number | null) {
  if (n == null) return '—'
  return `${n.toFixed(1)}%`
}

const MONTHS = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
]

export default function KPIDashboard({ userId, initialKpis, prospectStats }: KPIDashboardProps) {
  const now = new Date()
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
  const currentMonthLabel = `${MONTHS[now.getMonth()]} ${now.getFullYear()}`

  const [kpis, setKpis] = useState<KPI[]>(initialKpis)
  const [selectedMonth, setSelectedMonth] = useState(currentMonth)

  const currentKpi = kpis.find((k) => k.month.startsWith(selectedMonth.substring(0, 7)))

  function handleSaved(kpi: KPI) {
    setKpis((prev) => {
      const idx = prev.findIndex((k) => k.id === kpi.id)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = kpi
        return next
      }
      return [kpi, ...prev]
    })
  }

  // Last 6 months for selector
  const monthOptions = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`
    const label = `${MONTHS[d.getMonth()]} ${d.getFullYear()}`
    return { value, label }
  })

  // Totals across all months
  const totalRevenue = kpis.reduce((s, k) => s + (k.revenue_pipeline ?? 0), 0)
  const totalEmails = kpis.reduce((s, k) => s + (k.emails_sent ?? 0), 0)
  const avgOpenRate = kpis.filter((k) => k.open_rate != null).reduce((s, k, _, a) => s + (k.open_rate ?? 0) / a.length, 0)

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      {/* Global KPI cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card p-5">
          <p className="text-xs text-gray-400 uppercase font-semibold tracking-wide">Total prospects</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{prospectStats.total}</p>
          <p className="text-xs text-gray-500 mt-1">{prospectStats.active} actifs</p>
        </div>
        <div className="card p-5">
          <p className="text-xs text-gray-400 uppercase font-semibold tracking-wide">Clients signés</p>
          <p className="text-3xl font-bold text-green-600 mt-1">{prospectStats.clients}</p>
          <p className="text-xs text-gray-500 mt-1">
            {prospectStats.total > 0
              ? `${((prospectStats.clients / prospectStats.total) * 100).toFixed(1)}% de conversion`
              : '—'}
          </p>
        </div>
        <div className="card p-5">
          <p className="text-xs text-gray-400 uppercase font-semibold tracking-wide">CA pipeline total</p>
          <p className="text-3xl font-bold text-brand-600 mt-1">{formatEur(totalRevenue)}</p>
          <p className="text-xs text-gray-500 mt-1">cumulé</p>
        </div>
        <div className="card p-5">
          <p className="text-xs text-gray-400 uppercase font-semibold tracking-wide">Emails envoyés</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{totalEmails}</p>
          <p className="text-xs text-gray-500 mt-1">
            taux ouverture moyen : {avgOpenRate > 0 ? `${avgOpenRate.toFixed(1)}%` : '—'}
          </p>
        </div>
      </div>

      {/* Monthly KPI editor */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-gray-900">KPIs mensuels</h2>
          <select
            className="input w-auto"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          >
            {monthOptions.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        {currentKpi && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6 pb-6 border-b border-gray-100">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{currentKpi.emails_sent}</p>
              <p className="text-xs text-gray-500 mt-1">Emails envoyés</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{formatPct(currentKpi.open_rate)}</p>
              <p className="text-xs text-gray-500 mt-1">Taux d'ouverture</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-600">{formatPct(currentKpi.reply_rate)}</p>
              <p className="text-xs text-gray-500 mt-1">Taux de réponse</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{formatPct(currentKpi.conversion_rate)}</p>
              <p className="text-xs text-gray-500 mt-1">Taux de conversion</p>
            </div>
          </div>
        )}

        <KPIForm
          userId={userId}
          existing={currentKpi}
          month={selectedMonth}
          onSaved={handleSaved}
        />
      </div>

      {/* Historique */}
      {kpis.length > 0 && (
        <div className="card overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900 text-sm">Historique mensuel</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="table-th">Mois</th>
                  <th className="table-th text-right">Emails</th>
                  <th className="table-th text-right">Ouvertures</th>
                  <th className="table-th text-right">Réponses</th>
                  <th className="table-th text-right">Conversion</th>
                  <th className="table-th text-right">CA pipeline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {[...kpis]
                  .sort((a, b) => b.month.localeCompare(a.month))
                  .map((k) => {
                    const d = new Date(k.month)
                    return (
                      <tr key={k.id} className="hover:bg-gray-50/50">
                        <td className="table-td font-medium">
                          {MONTHS[d.getMonth()]} {d.getFullYear()}
                        </td>
                        <td className="table-td text-right">{k.emails_sent}</td>
                        <td className="table-td text-right text-blue-600">{formatPct(k.open_rate)}</td>
                        <td className="table-td text-right text-orange-600">{formatPct(k.reply_rate)}</td>
                        <td className="table-td text-right text-green-600">{formatPct(k.conversion_rate)}</td>
                        <td className="table-td text-right font-semibold text-brand-700">
                          {formatEur(k.revenue_pipeline ?? 0)}
                        </td>
                      </tr>
                    )
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
