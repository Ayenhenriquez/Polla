import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { Navbar } from '@/components/navbar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Trophy, Medal, Award } from 'lucide-react'

export default async function LeaderboardPage() {
  const session = await getSession()

  if (!session) {
    redirect('/')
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

  // Get all users with their stats
  const { data: users } = await supabase
    .from('users')
    .select('*')
    .eq('is_admin', false)
    .order('points', { ascending: false })

  // Get bets stats for each user
  const { data: allBets } = await supabase
    .from('bets')
    .select('user_id, status, points_won')

  const userStats = new Map<string, { totalBets: number; wonBets: number; exactPredictions: number }>()
  
  allBets?.forEach(bet => {
    const stats = userStats.get(bet.user_id) || { totalBets: 0, wonBets: 0, exactPredictions: 0 }
    stats.totalBets++
    if (bet.status === 'won_exact' || bet.status === 'won_winner') {
      stats.wonBets++
    }
    if (bet.status === 'won_exact') {
      stats.exactPredictions++
    }
    userStats.set(bet.user_id, stats)
  })

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-6 w-6 text-yellow-500" />
      case 2:
        return <Medal className="h-6 w-6 text-gray-400" />
      case 3:
        return <Award className="h-6 w-6 text-amber-700" />
      default:
        return <span className="w-6 h-6 flex items-center justify-center text-muted-foreground font-bold">{rank}</span>
    }
  }

  const getRankBg = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-yellow-500/20 to-yellow-600/10 border-yellow-500/30'
      case 2:
        return 'bg-gradient-to-r from-gray-400/20 to-gray-500/10 border-gray-400/30'
      case 3:
        return 'bg-gradient-to-r from-amber-700/20 to-amber-800/10 border-amber-700/30'
      default:
        return 'bg-card border-border'
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar username={profile.username} points={profile.points} isAdmin={profile.is_admin} />

      <main className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">
            <span className="gold-shimmer">Tabla de Posiciones</span>
          </h1>
          <p className="text-muted-foreground">
            Compite por ser el mejor pronosticador del Mundial 2026
          </p>
        </div>

        {/* Top 3 Podium */}
        {users && users.length >= 3 && (
          <div className="flex items-end justify-center gap-4 mb-8">
            {/* Second Place */}
            <div className="text-center">
              <div className="w-24 h-24 rounded-full bg-gray-400/20 flex items-center justify-center mx-auto mb-2 border-2 border-gray-400">
                <span className="text-2xl font-bold text-foreground">{users[1]?.username.slice(0, 2).toUpperCase()}</span>
              </div>
              <div className="font-semibold text-foreground">{users[1]?.username}</div>
              <div className="text-primary font-bold">{users[1]?.points} pts</div>
              <div className="h-16 w-20 bg-gray-400/30 rounded-t-lg mt-2 flex items-center justify-center">
                <Medal className="h-8 w-8 text-gray-400" />
              </div>
            </div>
            
            {/* First Place */}
            <div className="text-center">
              <div className="w-28 h-28 rounded-full bg-yellow-500/20 flex items-center justify-center mx-auto mb-2 border-2 border-yellow-500">
                <span className="text-3xl font-bold text-foreground">{users[0]?.username.slice(0, 2).toUpperCase()}</span>
              </div>
              <div className="font-semibold text-foreground">{users[0]?.username}</div>
              <div className="text-primary font-bold text-lg">{users[0]?.points} pts</div>
              <div className="h-24 w-24 bg-yellow-500/30 rounded-t-lg mt-2 flex items-center justify-center">
                <Trophy className="h-10 w-10 text-yellow-500" />
              </div>
            </div>
            
            {/* Third Place */}
            <div className="text-center">
              <div className="w-20 h-20 rounded-full bg-amber-700/20 flex items-center justify-center mx-auto mb-2 border-2 border-amber-700">
                <span className="text-xl font-bold text-foreground">{users[2]?.username.slice(0, 2).toUpperCase()}</span>
              </div>
              <div className="font-semibold text-foreground">{users[2]?.username}</div>
              <div className="text-primary font-bold">{users[2]?.points} pts</div>
              <div className="h-12 w-16 bg-amber-700/30 rounded-t-lg mt-2 flex items-center justify-center">
                <Award className="h-6 w-6 text-amber-700" />
              </div>
            </div>
          </div>
        )}

        {/* Full Leaderboard */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Clasificacion Completa</CardTitle>
          </CardHeader>
          <CardContent>
            {!users || users.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No hay usuarios registrados todavia.
              </div>
            ) : (
              <div className="space-y-2">
                {users.map((u, index) => {
                  const stats = userStats.get(u.id) || { totalBets: 0, wonBets: 0, exactPredictions: 0 }
                  const isCurrentUser = u.id === session.userId

                  return (
                    <div
                      key={u.id}
                      className={`flex items-center justify-between p-4 rounded-lg border ${getRankBg(index + 1)} ${isCurrentUser ? 'ring-2 ring-primary' : ''}`}
                    >
                      <div className="flex items-center gap-4">
                        {getRankIcon(index + 1)}
                        <div>
                          <div className="font-semibold text-foreground">
                            {u.username}
                            {isCurrentUser && <span className="text-xs text-primary ml-2">(Tu)</span>}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {stats.totalBets} apuestas | {stats.wonBets} ganadas | {stats.exactPredictions} exactas
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold text-primary">{u.points}</div>
                        <div className="text-xs text-muted-foreground">puntos</div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
