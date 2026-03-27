import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import KPIDashboard from '@/components/kpis/KPIDashboard'

export const metadata = {
  title: 'Tableau de Bord KPIs – KlavioPro',
}

export default async function KpisPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/connexion')

  const [kpisResult, prospectsResult] = await Promise.all([
    supabase
      .from('kpis')
      .select('*')
      .eq('user_id', user.id)
      .order('month', { ascending: false }),
    supabase
      .from('prospects')
      .select('status')
      .eq('user_id', user.id),
  ])

  const prospects = prospectsResult.data ?? []
  const prospectStats = {
    total: prospects.length,
    clients: prospects.filter((p) => p.status === 'client').length,
    active: prospects.filter((p) => !['client', 'refus', 'sans_besoin'].includes(p.status)).length,
    refused: prospects.filter((p) => p.status === 'refus' || p.status === 'sans_besoin').length,
  }

  return (
    <div>
      <div className="px-6 pt-6 pb-4">
        <h1 className="text-xl font-semibold text-gray-900">Tableau de bord KPIs</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Suivez vos performances de prospection mois par mois
        </p>
      </div>
      <KPIDashboard
        userId={user.id}
        initialKpis={kpisResult.data ?? []}
        prospectStats={prospectStats}
      />
    </div>
  )
}
