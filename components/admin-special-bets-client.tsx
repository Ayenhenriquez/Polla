'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Calendar, Clock, Trophy, Medal, Goal, Shield, Loader2, CheckCircle2 } from 'lucide-react'
import { updateSpecialBetsDeadlineAction, resolveSpecialBetAction } from '@/lib/actions'
import { toast } from 'sonner'
import type { Team, Player, SpecialBet } from '@/lib/types'
import { SPECIAL_POINTS } from '@/lib/types'

interface AdminSpecialBetsClientProps {
  teams: Team[]
  players: Player[]
  currentDeadline: string | null
  allSpecialBets: SpecialBet[]
}

export function AdminSpecialBetsClient({ 
  teams, 
  players, 
  currentDeadline,
  allSpecialBets 
}: AdminSpecialBetsClientProps) {
  const [deadline, setDeadline] = useState(currentDeadline || '')
  const [savingDeadline, setSavingDeadline] = useState(false)
  
  const [resolvingBet, setResolvingBet] = useState<string | null>(null)
  const [champion, setChampion] = useState('')
  const [runnerUp, setRunnerUp] = useState('')
  const [topScorer, setTopScorer] = useState('')
  const [leastGoals, setLeastGoals] = useState('')

  const handleSaveDeadline = async () => {
    setSavingDeadline(true)
    try {
      const result = await updateSpecialBetsDeadlineAction(deadline || null)
      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success('Fecha limite guardada correctamente')
      }
    } catch {
      toast.error('Error al guardar la fecha limite')
    } finally {
      setSavingDeadline(false)
    }
  }

  const handleResolveBet = async (
    betType: 'champion' | 'runner_up' | 'top_scorer' | 'least_goals_conceded',
    teamId?: string,
    playerId?: string
  ) => {
    if (!teamId && !playerId) {
      toast.error('Selecciona un equipo o jugador ganador')
      return
    }
    
    setResolvingBet(betType)
    try {
      const result = await resolveSpecialBetAction(betType, teamId, playerId)
      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success('Apuesta resuelta correctamente')
      }
    } catch {
      toast.error('Error al resolver la apuesta')
    } finally {
      setResolvingBet(null)
    }
  }

  // Count bets per type
  const betCounts = {
    champion: allSpecialBets.filter(b => b.bet_type === 'champion').length,
    runner_up: allSpecialBets.filter(b => b.bet_type === 'runner_up').length,
    top_scorer: allSpecialBets.filter(b => b.bet_type === 'top_scorer').length,
    least_goals_conceded: allSpecialBets.filter(b => b.bet_type === 'least_goals_conceded').length,
  }

  // Check if already resolved
  const isResolved = (betType: string) => {
    return allSpecialBets.some(b => b.bet_type === betType && b.status !== 'pending')
  }

  // Group players by team
  const playersByTeam = players.reduce((acc, player) => {
    const teamId = player.team_id
    if (!acc[teamId]) {
      acc[teamId] = []
    }
    acc[teamId].push(player)
    return acc
  }, {} as Record<string, Player[]>)

  return (
    <div className="space-y-6">
      {/* Deadline Configuration */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Calendar className="h-5 w-5 text-primary" />
            Fecha Limite de Apuestas Especiales
          </CardTitle>
          <CardDescription>
            Configura hasta cuando los usuarios pueden hacer sus apuestas especiales
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4 items-end">
            <div className="flex-1 space-y-2">
              <Label htmlFor="deadline">Fecha y hora limite</Label>
              <Input
                id="deadline"
                type="datetime-local"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </div>
            <Button onClick={handleSaveDeadline} disabled={savingDeadline}>
              {savingDeadline ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Clock className="h-4 w-4 mr-2" />}
              Guardar
            </Button>
          </div>
          {currentDeadline && (
            <p className="text-sm text-muted-foreground">
              Actual: {new Date(currentDeadline).toLocaleDateString('es-ES', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Resolve Special Bets */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Trophy className="h-5 w-5 text-primary" />
            Resolver Apuestas Especiales
          </CardTitle>
          <CardDescription>
            Selecciona los ganadores para asignar puntos a los usuarios que acertaron
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Champion */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-primary" />
                Campeon del Mundial
                <span className="text-primary font-bold">({SPECIAL_POINTS.CHAMPION} pts)</span>
              </Label>
              <div className="flex items-center gap-2">
                <Badge variant="outline">{betCounts.champion} apuestas</Badge>
                {isResolved('champion') && (
                  <Badge className="bg-green-500">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Resuelto
                  </Badge>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={champion} onValueChange={setChampion} disabled={isResolved('champion')}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Selecciona el campeon" />
                </SelectTrigger>
                <SelectContent>
                  {teams.map(team => (
                    <SelectItem key={team.id} value={team.id}>
                      {team.flag_url && <span className="mr-2">{team.flag_url}</span>}
                      {team.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button 
                onClick={() => handleResolveBet('champion', champion)}
                disabled={!champion || resolvingBet === 'champion' || isResolved('champion')}
                variant="default"
              >
                {resolvingBet === 'champion' ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Resolver'}
              </Button>
            </div>
          </div>

          <Separator />

          {/* Runner Up */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2">
                <Medal className="h-4 w-4 text-secondary" />
                Subcampeon del Mundial
                <span className="text-secondary font-bold">({SPECIAL_POINTS.RUNNER_UP} pts)</span>
              </Label>
              <div className="flex items-center gap-2">
                <Badge variant="outline">{betCounts.runner_up} apuestas</Badge>
                {isResolved('runner_up') && (
                  <Badge className="bg-green-500">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Resuelto
                  </Badge>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={runnerUp} onValueChange={setRunnerUp} disabled={isResolved('runner_up')}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Selecciona el subcampeon" />
                </SelectTrigger>
                <SelectContent>
                  {teams.map(team => (
                    <SelectItem key={team.id} value={team.id}>
                      {team.flag_url && <span className="mr-2">{team.flag_url}</span>}
                      {team.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button 
                onClick={() => handleResolveBet('runner_up', runnerUp)}
                disabled={!runnerUp || resolvingBet === 'runner_up' || isResolved('runner_up')}
                variant="default"
              >
                {resolvingBet === 'runner_up' ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Resolver'}
              </Button>
            </div>
          </div>

          <Separator />

          {/* Top Scorer */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2">
                <Goal className="h-4 w-4 text-primary" />
                Goleador del Mundial
                <span className="text-primary font-bold">({SPECIAL_POINTS.TOP_SCORER} pts)</span>
              </Label>
              <div className="flex items-center gap-2">
                <Badge variant="outline">{betCounts.top_scorer} apuestas</Badge>
                {isResolved('top_scorer') && (
                  <Badge className="bg-green-500">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Resuelto
                  </Badge>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={topScorer} onValueChange={setTopScorer} disabled={isResolved('top_scorer')}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Selecciona el goleador" />
                </SelectTrigger>
                <SelectContent className="max-h-[300px]">
                  {Object.entries(playersByTeam).map(([teamId, teamPlayers]) => {
                    const team = teams.find(t => t.id === teamId)
                    return (
                      <div key={teamId}>
                        <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground bg-muted">
                          {team?.name || 'Sin equipo'}
                        </div>
                        {teamPlayers.map(player => (
                          <SelectItem key={player.id} value={player.id}>
                            {player.number && <span className="mr-1 text-muted-foreground">#{player.number}</span>}
                            {player.name}
                          </SelectItem>
                        ))}
                      </div>
                    )
                  })}
                </SelectContent>
              </Select>
              <Button 
                onClick={() => handleResolveBet('top_scorer', undefined, topScorer)}
                disabled={!topScorer || resolvingBet === 'top_scorer' || isResolved('top_scorer')}
                variant="default"
              >
                {resolvingBet === 'top_scorer' ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Resolver'}
              </Button>
            </div>
          </div>

          <Separator />

          {/* Least Goals Conceded */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                Valla Menos Vencida
                <span className="text-primary font-bold">({SPECIAL_POINTS.LEAST_GOALS_CONCEDED} pts)</span>
              </Label>
              <div className="flex items-center gap-2">
                <Badge variant="outline">{betCounts.least_goals_conceded} apuestas</Badge>
                {isResolved('least_goals_conceded') && (
                  <Badge className="bg-green-500">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Resuelto
                  </Badge>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={leastGoals} onValueChange={setLeastGoals} disabled={isResolved('least_goals_conceded')}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Selecciona el equipo" />
                </SelectTrigger>
                <SelectContent>
                  {teams.map(team => (
                    <SelectItem key={team.id} value={team.id}>
                      {team.flag_url && <span className="mr-2">{team.flag_url}</span>}
                      {team.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button 
                onClick={() => handleResolveBet('least_goals_conceded', leastGoals)}
                disabled={!leastGoals || resolvingBet === 'least_goals_conceded' || isResolved('least_goals_conceded')}
                variant="default"
              >
                {resolvingBet === 'least_goals_conceded' ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Resolver'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
