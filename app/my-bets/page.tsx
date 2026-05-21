import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { Navbar } from '@/components/navbar'
import { Card, CardContent } from '@/components/ui/card'
import { Trophy, Check, X, Clock, Target, Users } from 'lucide-react'

export default async function MyBetsPage() {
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

  const { data: bets } = await supabase
    .from('bets')
    .select(`
      *,
      match:matches(
        *,
        home_team:teams!matches_home_team_id_fkey(*),
        away_team:teams!matches_away_team_id_fkey(*)
      ),
      bet_predicted_scorers(
        player:players(*)
      )
    `)
    .eq('user_id', session.userId)
    .order('created_at', { ascending: false })

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'won_exact':
        return <Trophy className="h-5 w-5 text-primary" />
      case 'won_winner':
      case 'won_draw':
        return <Check className="h-5 w-5 text-secondary" />
      case 'won_partial':
        return <Target className="h-5 w-5 text-blue-500" />
      case 'lost':
        return <X className="h-5 w-5 text-destructive" />
      default:
        return <Clock className="h-5 w-5 text-muted-foreground" />
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'won_exact':
        return 'Marcador exacto'
      case 'won_winner':
        return 'Ganador correcto'
      case 'won_draw':
        return 'Empate correcto'
      case 'won_partial':
        return 'Acierto parcial'
      case 'lost':
        return 'Sin puntos'
      default:
        return 'Pendiente'
    }
  }

  const totalBets = bets?.length || 0
  const wonBets = bets?.filter(b => b.points_won > 0).length || 0
  const exactBets = bets?.filter(b => b.status === 'won_exact').length || 0
  const totalWon = bets?.reduce((sum, bet) => sum + bet.points_won, 0) || 0

  return (
    <div className="min-h-screen bg-background">
      <Navbar username={profile.username} points={profile.points} isAdmin={false} />

      <main className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-foreground mb-6">Mis Predicciones</h1>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-card border-border">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-foreground">{totalBets}</div>
              <div className="text-xs text-muted-foreground">Total Predicciones</div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-secondary">{wonBets}</div>
              <div className="text-xs text-muted-foreground">Con Puntos</div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary">{exactBets}</div>
              <div className="text-xs text-muted-foreground">Exactas</div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary">{totalWon}</div>
              <div className="text-xs text-muted-foreground">Puntos Totales</div>
            </CardContent>
          </Card>
        </div>

        {/* Bets List */}
        {!bets || bets.length === 0 ? (
          <div className="text-center py-12">
            <Trophy className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">
              Aun no tienes predicciones
            </h2>
            <p className="text-muted-foreground">
              Ve a la seccion de partidos para hacer tu primera prediccion.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {bets.map(bet => (
              <Card key={bet.id} className="bg-card border-border">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="mt-1">{getStatusIcon(bet.status)}</div>
                      <div className="space-y-1">
                        <div className="font-medium text-foreground">
                          {bet.match?.home_team?.name} vs {bet.match?.away_team?.name}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Tu prediccion: <span className="font-medium text-foreground">{bet.predicted_home_score} - {bet.predicted_away_score}</span>
                        </div>
                        {bet.match?.status === 'finished' && (
                          <div className="text-sm text-muted-foreground">
                            Resultado: <span className="font-medium text-primary">{bet.match.home_score} - {bet.match.away_score}</span>
                          </div>
                        )}
                        {bet.bet_predicted_scorers && bet.bet_predicted_scorers.length > 0 && (
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Users className="h-3 w-3" />
                            Goleadores: {bet.bet_predicted_scorers.map((ps: { player: { name: string } }) => ps.player?.name).filter(Boolean).join(', ')}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      {bet.status !== 'pending' && bet.points_won > 0 ? (
                        <div className="space-y-1">
                          <div className="text-lg font-bold text-primary">
                            +{bet.points_won} pts
                          </div>
                          <div className="text-xs text-muted-foreground space-y-0.5">
                            {bet.points_exact_score > 0 && <div>Exacto: +{bet.points_exact_score}</div>}
                            {bet.points_winner > 0 && <div>Ganador: +{bet.points_winner}</div>}
                            {bet.points_partial > 0 && <div>Parcial: +{bet.points_partial}</div>}
                            {bet.points_scorers > 0 && <div>Goleadores: +{bet.points_scorers}</div>}
                            {bet.points_all_scorers > 0 && <div>Todos goleadores: +{bet.points_all_scorers}</div>}
                          </div>
                        </div>
                      ) : bet.status === 'pending' ? (
                        <div className="text-sm text-muted-foreground">Esperando resultado</div>
                      ) : (
                        <div className="text-sm text-destructive">0 pts</div>
                      )}
                      <div className="text-xs text-muted-foreground mt-1">
                        {getStatusLabel(bet.status)}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
