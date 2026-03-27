import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ProspectsTable from '@/components/prospects/ProspectsTable'

export const metadata = {
  title: 'CRM Prospects – KlavioPro',
}

export default async function ProspectsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/connexion')

  const { data: prospects } = await supabase
    .from('prospects')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="flex flex-col h-screen">
      {/* Page header */}
      <div className="px-6 pt-6 pb-4">
        <h1 className="text-xl font-semibold text-gray-900">CRM Prospects</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Gérez votre pipeline de prospection Klaviyo
        </p>
      </div>

      {/* Table card */}
      <div className="mx-6 mb-6 card flex-1 overflow-hidden flex flex-col min-h-0">
        <ProspectsTable
          initialProspects={prospects ?? []}
          userId={user.id}
        />
      </div>
    </div>
  )
}
