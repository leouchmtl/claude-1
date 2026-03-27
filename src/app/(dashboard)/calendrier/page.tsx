import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import RelanceCalendar from '@/components/calendrier/RelanceCalendar'

export const metadata = {
  title: 'Calendrier de Relance – KlavioPro',
}

export default async function CalendrierPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/connexion')

  const { data: prospects } = await supabase
    .from('prospects')
    .select('*')
    .eq('user_id', user.id)
    .not('status', 'in', '("client","refus","sans_besoin")')
    .order('next_followup_date', { ascending: true })

  return (
    <div>
      <div className="px-6 pt-6 pb-4">
        <h1 className="text-xl font-semibold text-gray-900">Calendrier de relance</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Suivez vos relances et avancez vos prospects dans le pipeline
        </p>
      </div>
      <RelanceCalendar
        initialProspects={prospects ?? []}
        userId={user.id}
      />
    </div>
  )
}
