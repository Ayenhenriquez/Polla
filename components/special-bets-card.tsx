'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Trophy, Medal, Goal, Shield, Clock, CheckCircle2, Loader2 } from 'lucide-react'
import { placeSpecialBetAction } from '@/lib/actions'
import { toast } from 'sonner'
import type { Team, Player, SpecialBet } from '@/lib/types'
import { SPECIAL_POINTS } from '@/lib/types'

interface SpecialBetsCardProps {
  teams: Team[]
  players: Player[]
  existingBets: SpecialBet[]
  deadline: string | null
}

export function SpecialBetsCard({ teams, players, existingBets, deadline }: SpecialBetsCardProps) {
  const [loading, setLoading] = useState<string | null>(null)
  const [champion, setChampion] = useState<string>(
    existingBets.find(b => b.bet_type === 'champion')?.team_id || ''
  )
  const [runnerUp, setRunnerUp] = useState<string>(
    existingBets.find(b => b.bet_type === 'runner_up')?.team_id || ''
  )
  const [topScorer, setTopScorer] = useState<string>(
    existingBets.find(b => b.bet_type === 'top_scorer')?.player_id || ''
  )
  const [leastGoals, setLeastGoals] = useState<string>(
    existingBets.find(b => b.bet_type === 'least_goals_conceded')?.team_id || ''
  )

  const isDeadlinePassed = deadline ? new Date() > new Date(deadline) : false
  
  const formatDeadline = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getBetStatus = (betType: string) => {
    const bet = existingBets.find(b => b.bet_type === betType)
    if (!bet) return null
    return bet.status
  }

  const handleSaveBet = async (
    betType: 'champion' | 'runner_up' | 'top_scorer' | 'least_goals_conceded',
    value: string,
    isPlayer: boolean = false
  ) => {
    if (!value) return
    
    setLoading(betType)
    try {
      const result = await placeSpecialBetAction(
        betType,
        isPlayer ? undefined : value,
        isPlayer ? value : undefined
      )
      
      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success('Apuesta guardada correctamente')
      }
    } catch {
      toast.error('Error al guardar la apuesta')
    } finally {
      setLoading(null)
    }
  }

  const renderStatusBadge = (betType: string) => {
    const status = getBetStatus(betType)
    if (!status) return null
    
    if (status === 'pending') {
      return <Badge variant="outline" className="ml-2"><Clock className="h-3 w-3 mr-1" />Pendiente</Badge>
    }
    if (status === 'won') {
      return <Badge className="ml-2 bg-green-500"><CheckCircle2 className="h-3 w-3 mr-1" />Ganada</Badge>
    }
    return <Badge variant="destructive" className="ml-2">Perdida</Badge>
  }

  // Group players by team for easier selection
  const playersByTeam = players.reduce((acc, player) => {
    const teamId = player.team_id
    if (!acc[teamId]) {
      acc[teamId] = []
    }
    acc[teamId].push(player)
    return acc
  }, {} as Record<string, Player[]>)

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Trophy className="h-5 w-5 text-primary" />
            Apuestas Especiales
          </CardTitle>
          {deadline && (
            <Badge variant={isDeadlinePassed ? "destructive" : "outline"} className="text-xs">
              <Clock className="h-3 w-3 mr-1" />
              {isDeadlinePassed ? 'Cerrado' : `Hasta: ${formatDeadline(deadline)}`}
            </Badge>
          )}
        </div>
        {!deadline && (
          <p className="text-sm text-muted-foreground">
            El administrador aun no ha configurado la fecha limite
          </p>
        )}
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Champion */}
        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-primary" />
            Campeon del Mundial
            <span className="text-primary font-bold">({SPECIAL_POINTS.CHAMPION} pts)</span>
            {renderStatusBadge('champion')}
          </Label>
          <div className="flex gap-2">
            <Select 
              value={champion} 
              onValueChange={setChampion}
              disabled={isDeadlinePassed}
            >
              <SelectTrigger className="flex-1">
                <SelectValue placeholder="Selecciona un equipo" />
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
              onClick={() => handleSaveBet('champion', champion)}
              disabled={!champion || isDeadlinePassed || loading === 'champion'}
              size="sm"
            >
              {loading === 'champion' ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Guardar'}
            </Button>
          </div>
        </div>

        {/* Runner Up */}
        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Medal className="h-4 w-4 text-secondary" />
            Subcampeon del Mundial
            <span className="text-secondary font-bold">({SPECIAL_POINTS.RUNNER_UP} pts)</span>
            {renderStatusBadge('runner_up')}
          </Label>
          <div className="flex gap-2">
            <Select 
              value={runnerUp} 
              onValueChange={setRunnerUp}
              disabled={isDeadlinePassed}
            >
              <SelectTrigger className="flex-1">
                <SelectValue placeholder="Selecciona un equipo" />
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
              onClick={() => handleSaveBet('runner_up', runnerUp)}
              disabled={!runnerUp || isDeadlinePassed || loading === 'runner_up'}
              size="sm"
            >
              {loading === 'runner_up' ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Guardar'}
            </Button>
          </div>
        </div>

        {/* Top Scorer */}
        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Goal className="h-4 w-4 text-primary" />
            Goleador del Mundial
            <span className="text-primary font-bold">({SPECIAL_POINTS.TOP_SCORER} pts)</span>
            {renderStatusBadge('top_scorer')}
          </Label>
          <div className="flex gap-2">
            <Select 
              value={topScorer} 
              onValueChange={setTopScorer}
              disabled={isDeadlinePassed}
            >
              <SelectTrigger className="flex-1">
                <SelectValue placeholder="Selecciona un jugador" />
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
              onClick={() => handleSaveBet('top_scorer', topScorer, true)}
              disabled={!topScorer || isDeadlinePassed || loading === 'top_scorer'}
              size="sm"
            >
              {loading === 'top_scorer' ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Guardar'}
            </Button>
          </div>
        </div>

        {/* Least Goals Conceded */}
        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" />
            Valla Menos Vencida
            <span className="text-primary font-bold">({SPECIAL_POINTS.LEAST_GOALS_CONCEDED} pts)</span>
            {renderStatusBadge('least_goals_conceded')}
          </Label>
          <p className="text-xs text-muted-foreground">Arquero/equipo con menos goles recibidos</p>
          <div className="flex gap-2">
            <Select 
              value={leastGoals} 
              onValueChange={setLeastGoals}
              disabled={isDeadlinePassed}
            >
              <SelectTrigger className="flex-1">
                <SelectValue placeholder="Selecciona un equipo" />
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
              onClick={() => handleSaveBet('least_goals_conceded', leastGoals)}
              disabled={!leastGoals || isDeadlinePassed || loading === 'least_goals_conceded'}
              size="sm"
            >
              {loading === 'least_goals_conceded' ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Guardar'}
            </Button>
          </div>
        </div>

        {isDeadlinePassed && (
          <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-center">
            <p className="text-sm text-destructive font-medium">
              El plazo para las apuestas especiales ha terminado
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
