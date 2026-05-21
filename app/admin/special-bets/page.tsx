import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { Navbar } from '@/components/navbar'
import { AdminSpecialBetsClient } from '@/components/admin-special-bets-client'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { SpecialBet } from '@/lib/types'

export default async function AdminSpecialBetsPage() {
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

  // Get all teams
  const { data: teams } = await supabase
    .from('teams')
    .select('*')
    .order('name', { ascending: true })

  // Get all players
  const { data: players } = await supabase
    .from('players')
    .select('*')
    .order('name', { ascending: true })

  // Get current deadline setting
  const { data: deadlineSetting } = await supabase
    .from('settings')
    .select('value')
    .eq('key', 'special_bets_deadline')
    .single()

  // Get all special bets
  const { data: allSpecialBets } = await supabase
    .from('special_bets')
    .select(`
      *,
      team:teams(*),
      player:players(*)
    `)

  return (
    <div className="min-h-screen bg-background">
      <Navbar username={profile.username} points={profile.points} isAdmin={true} />

      <main className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/admin">
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver al panel
            </Button>
          </Link>
          <h1 className="text-3xl font-bold mb-2">
            <span className="gold-shimmer">Apuestas Especiales</span>
          </h1>
          <p className="text-muted-foreground">
            Configura la fecha limite y resuelve las apuestas especiales del Mundial
          </p>
        </div>

        <AdminSpecialBetsClient
          teams={teams || []}
          players={players || []}
          currentDeadline={deadlineSetting?.value || null}
          allSpecialBets={(allSpecialBets || []) as SpecialBet[]}
        />
      </main>
    </div>
  )
}
