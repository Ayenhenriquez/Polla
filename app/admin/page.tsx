import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { Navbar } from '@/components/navbar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, CalendarDays, Trophy, TrendingUp, Star } from 'lucide-react'
import Link from 'next/link'

export default async function AdminPage() {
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

  // Get stats
  const { count: usersCount } = await supabase
    .from('users')
    .select('*', { count: 'exact', head: true })
    .eq('is_admin', false)

  const { count: matchesCount } = await supabase
    .from('matches')
    .select('*', { count: 'exact', head: true })

  const { count: betsCount } = await supabase
    .from('bets')
    .select('*', { count: 'exact', head: true })

  const { count: pendingMatches } = await supabase
    .from('matches')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'pending')

  const { count: specialBetsCount } = await supabase
    .from('special_bets')
    .select('*', { count: 'exact', head: true })

  return (
    <div className="min-h-screen bg-background">
      <Navbar username={profile.username} points={profile.points} isAdmin={true} />

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">
            <span className="gold-shimmer">Panel de Administracion</span>
          </h1>
          <p className="text-muted-foreground">
            Gestiona usuarios, partidos y resultados del Mundial 2026
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground">{usersCount || 0}</div>
                  <div className="text-sm text-muted-foreground">Usuarios</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-secondary/10">
                  <CalendarDays className="h-6 w-6 text-secondary" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground">{matchesCount || 0}</div>
                  <div className="text-sm text-muted-foreground">Partidos</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Trophy className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground">{betsCount || 0}</div>
                  <div className="text-sm text-muted-foreground">Apuestas</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-secondary/10">
                  <TrendingUp className="h-6 w-6 text-secondary" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground">{pendingMatches || 0}</div>
                  <div className="text-sm text-muted-foreground">Por jugar</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Star className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground">{specialBetsCount || 0}</div>
                  <div className="text-sm text-muted-foreground">Ap. Especiales</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-6">
          <Link href="/admin/users">
            <Card className="bg-card border-border hover:border-primary/50 transition-colors cursor-pointer h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <Users className="h-5 w-5 text-primary" />
                  Gestionar Usuarios
                </CardTitle>
                <CardDescription>
                  Crea nuevos usuarios y gestiona sus credenciales de acceso
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Los usuarios creados reciben 50 puntos iniciales para apostar.
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin/matches">
            <Card className="bg-card border-border hover:border-primary/50 transition-colors cursor-pointer h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <CalendarDays className="h-5 w-5 text-secondary" />
                  Gestionar Partidos
                </CardTitle>
                <CardDescription>
                  Crea partidos y registra los resultados
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Los puntos se calculan automaticamente al registrar resultados.
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin/special-bets">
            <Card className="bg-card border-border hover:border-primary/50 transition-colors cursor-pointer h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <Star className="h-5 w-5 text-primary" />
                  Apuestas Especiales
                </CardTitle>
                <CardDescription>
                  Configura fecha limite y resuelve apuestas especiales
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Campeon, subcampeon, goleador y valla menos vencida.
                </p>
              </CardContent>
            </Card>
          </Link>
        </div>
      </main>
    </div>
  )
}
