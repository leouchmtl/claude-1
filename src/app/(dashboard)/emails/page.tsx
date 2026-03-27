import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import EmailGenerator from '@/components/emails/EmailGenerator'

export const metadata = {
  title: 'Emails Froids – KlavioPro',
}

export default async function EmailsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/connexion')

  const { data: prospects } = await supabase
    .from('prospects')
    .select('id, brand, contact_name, gap')
    .eq('user_id', user.id)
    .order('brand')

  return (
    <div>
      <div className="px-6 pt-6 pb-4">
        <h1 className="text-xl font-semibold text-gray-900">Générateur d'emails froids</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Générez 6 variantes d'email personnalisées pour chaque prospect
        </p>
      </div>
      <EmailGenerator
        userId={user.id}
        prospects={prospects ?? []}
      />
    </div>
  )
}
