import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { Navbar } from '@/components/navbar'
import { AdminUsersClient } from '@/components/admin-users-client'

export default async function AdminUsersPage() {
  const session = await getSession()

  if (!session) {
    redirect('/')
  }

  if (!session.isAdmin) {
    redirect('/dashboard')
  }

  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('users')
    .select('*')
    .eq('id', session.userId)
    .single()

  if (!profile) {
    redirect('/')
  }

  const { data: users } = await supabase
    .from('users')
    .select('*')
    .eq('is_admin', false)
    .order('created_at', { ascending: false })

  return (
    <div className="min-h-screen bg-background">
      <Navbar username={profile.username} points={profile.points} isAdmin={true} />

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground mb-2">Gestionar Usuarios</h1>
          <p className="text-muted-foreground">
            Crea usuarios y comparte las credenciales con los participantes
          </p>
        </div>

        <AdminUsersClient users={users || []} />
      </main>
    </div>
  )
}
