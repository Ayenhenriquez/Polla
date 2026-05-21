import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { Navbar } from '@/components/navbar'
import { AdminMatchesClient } from '@/components/admin-matches-client'

export default async function AdminMatchesPage() {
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

  const { data: teams } = await supabase
    .from('teams')
    .select('*')
    .order('group_name', { ascending: true })
    .order('name', { ascending: true })

  const { data: players } = await supabase
    .from('players')
    .select('*')
    .order('name', { ascending: true })

  const { data: matches } = await supabase
    .from('matches')
    .select(`
      *,
      home_team:teams!matches_home_team_id_fkey(*),
      away_team:teams!matches_away_team_id_fkey(*)
    `)
    .order('match_date', { ascending: true })

  // Get bet counts for each match
  const { data: betCounts } = await supabase
    .from('bets')
    .select('match_id')

  const betCountMap = new Map<string, number>()
  betCounts?.forEach(bet => {
    betCountMap.set(bet.match_id, (betCountMap.get(bet.match_id) || 0) + 1)
  })

  const matchesWithCounts = matches?.map(match => ({
    ...match,
    bets_count: betCountMap.get(match.id) || 0,
  })) || []

  return (
    <div className="min-h-screen bg-background">
      <Navbar username={profile.username} points={profile.points} isAdmin={true} />

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground mb-2">Gestionar Partidos</h1>
          <p className="text-muted-foreground">
            Crea partidos y registra los resultados para calcular puntos
          </p>
        </div>

        <AdminMatchesClient teams={teams || []} matches={matchesWithCounts} players={players || []} />
      </main>
    </div>
  )
}
