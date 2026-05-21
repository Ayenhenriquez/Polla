import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { Navbar } from '@/components/navbar'
import { MatchCard } from '@/components/match-card'
import { Trophy, Info } from 'lucide-react'
import { POINTS } from '@/lib/types'

export default async function DashboardPage() {
  const session = await getSession()

  if (!session) {
    redirect('/')
  }

  if (session.isAdmin) {
    redirect('/admin')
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

  // Get matches with teams
  const { data: matches } = await supabase
    .from('matches')
    .select(`
      *,
      home_team:teams!matches_home_team_id_fkey(*),
      away_team:teams!matches_away_team_id_fkey(*)
    `)
    .order('match_date', { ascending: true })

  // Get all players
  const { data: players } = await supabase
    .from('players')
    .select('*')
    .order('name', { ascending: true })

  // Get user's bets with predicted scorers
  const { data: userBets } = await supabase
    .from('bets')
    .select(`
      *,
      bet_predicted_scorers (
        player_id,
        player:players (*)
      )
    `)
    .eq('user_id', session.userId)

  const betsByMatch = new Map(
    userBets?.map(bet => [bet.match_id, {
      ...bet,
      predicted_scorers: bet.bet_predicted_scorers
    }]) || []
  )

  // Group matches by date
  const matchesByDate = new Map<string, typeof matches>()
  matches?.forEach(match => {
    const dateKey = new Date(match.match_date).toDateString()
    if (!matchesByDate.has(dateKey)) {
      matchesByDate.set(dateKey, [])
    }
    matchesByDate.get(dateKey)?.push(match)
  })

  const formatDateHeader = (dateStr: string) => {
    const date = new Date(dateStr)
    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    if (date.toDateString() === today.toDateString()) {
      return 'Hoy'
    }
    if (date.toDateString() === tomorrow.toDateString()) {
      return 'Manana'
    }
    return date.toLocaleDateString('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    })
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar username={profile.username} points={profile.points} isAdmin={false} />

      <main className="container mx-auto px-4 py-8">
        {/* Welcome Banner */}
        <div className="mb-8 p-6 rounded-xl bg-gradient-to-r from-secondary/20 to-primary/20 border border-border">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/20">
              <Trophy className="h-7 w-7 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                Bienvenido, {profile.username}
              </h1>
              <p className="text-muted-foreground">
                Tienes <span className="text-primary font-bold">{profile.points} puntos</span> acumulados
              </p>
            </div>
          </div>
        </div>

        {/* Scoring System Info */}
        <div className="mb-8 p-4 rounded-xl bg-card border border-border">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <h3 className="font-semibold text-foreground mb-2">Sistema de Puntos</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2 text-sm">
                <div className="flex flex-col">
                  <span className="text-muted-foreground">Marcador exacto</span>
                  <span className="text-primary font-bold">{POINTS.EXACT_SCORE} pts</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-muted-foreground">Ganador correcto</span>
                  <span className="text-primary font-bold">{POINTS.CORRECT_WINNER} pts</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-muted-foreground">Empate correcto</span>
                  <span className="text-primary font-bold">{POINTS.CORRECT_DRAW} pts</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-muted-foreground">Goles de un equipo</span>
                  <span className="text-primary font-bold">{POINTS.PARTIAL_SCORE} pt</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-muted-foreground">Por goleador</span>
                  <span className="text-primary font-bold">{POINTS.SCORER_CORRECT} pt</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-muted-foreground">Todos los goleadores</span>
                  <span className="text-primary font-bold">{POINTS.ALL_SCORERS} pts</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Matches by Date */}
        {matchesByDate.size === 0 ? (
          <div className="text-center py-12">
            <Trophy className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">
              No hay partidos programados
            </h2>
            <p className="text-muted-foreground">
              El administrador aun no ha creado partidos. Vuelve pronto.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {Array.from(matchesByDate.entries()).map(([dateStr, dateMatches]) => (
              <section key={dateStr}>
                <h2 className="text-lg font-semibold text-foreground mb-4 capitalize">
                  {formatDateHeader(dateStr)}
                </h2>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {dateMatches?.map(match => (
                    <MatchCard
                      key={match.id}
                      match={match}
                      userPoints={profile.points}
                      hasBet={betsByMatch.has(match.id)}
                      existingBet={betsByMatch.get(match.id)}
                      players={players || []}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
