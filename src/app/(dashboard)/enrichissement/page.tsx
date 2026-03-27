import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import EnrichissementTool from '@/components/enrichissement/EnrichissementTool'

export const metadata = {
  title: 'Enrichissement Email – KlavioPro',
}

export default async function EnrichissementPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/connexion')

  return (
    <div>
      <div className="px-6 pt-6 pb-4">
        <h1 className="text-xl font-semibold text-gray-900">Enrichissement &amp; vérification</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Trouvez et vérifiez les emails de vos prospects via Hunter.io et Prospeo
        </p>
      </div>
      <EnrichissementTool />
    </div>
  )
}
