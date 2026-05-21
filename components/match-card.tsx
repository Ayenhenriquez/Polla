'use client'

import { useState, useEffect } from 'react'
import { placeBetAction } from '@/lib/actions'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle,
  DialogFooter 
} from '@/components/ui/dialog'
import { Calendar, Clock, Trophy, Loader2, Check, Info } from 'lucide-react'
import type { Match, Team, Player } from '@/lib/types'
import { POINTS } from '@/lib/types'

interface MatchCardProps {
  match: Match & { home_team: Team; away_team: Team }
  userPoints: number
  hasBet: boolean
  existingBet?: {
    predicted_home_score: number
    predicted_away_score: number
    predicted_scorers?: { player?: Player }[]
  }
  players: Player[]
}

export function MatchCard({ match, userPoints, hasBet, existingBet, players }: MatchCardProps) {
  const [open, setOpen] = useState(false)
  const [homeScore, setHomeScore] = useState(0)
  const [awayScore, setAwayScore] = useState(0)
  const [selectedScorers, setSelectedScorers] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const matchDate = new Date(match.match_date)
  // Solo cerrar predicciones 1 hora antes del partido o si ya termino
  const now = new Date()
  const oneHourBefore = new Date(matchDate.getTime() - 60 * 60 * 1000)
  const isPast = now >= oneHourBefore
  const isFinished = match.status === 'finished'
  const isLive = match.status === 'live'

  // Filter players for the two teams in the match
  const homePlayers = players.filter(p => p.team_id === match.home_team_id)
  const awayPlayers = players.filter(p => p.team_id === match.away_team_id)

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('es-ES', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    })
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const stageLabels: Record<string, string> = {
    groups: 'Fase de Grupos',
    round_of_16: 'Octavos de Final',
    quarter_finals: 'Cuartos de Final',
    semi_finals: 'Semifinales',
    third_place: 'Tercer Puesto',
    final: 'Final',
  }

  const handleScorerToggle = (playerId: string) => {
    setSelectedScorers(prev => 
      prev.includes(playerId) 
        ? prev.filter(id => id !== playerId)
        : [...prev, playerId]
    )
  }

  const handleBet = async () => {
    setError('')
    setLoading(true)

    const result = await placeBetAction(match.id, homeScore, awayScore, selectedScorers)

    if (result.error) {
      setError(result.error)
      setLoading(false)
      return
    }

    setOpen(false)
    setLoading(false)
  }

  return (
    <>
      <Card className={`border-border bg-card/80 backdrop-blur-sm transition-all hover:border-primary/50 ${isFinished ? 'opacity-75' : ''}`}>
        <CardContent className="p-4">
          {/* Stage & Date */}
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs px-2 py-1 rounded-full bg-secondary/20 text-secondary-foreground">
              {stageLabels[match.stage]}
            </span>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3" />
              {formatDate(matchDate)}
              <Clock className="h-3 w-3 ml-1" />
              {formatTime(matchDate)}
            </div>
          </div>

          {/* Teams */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1 text-center">
              <div className="text-2xl mb-1">{getFlag(match.home_team.code)}</div>
              <div className="font-semibold text-sm">{match.home_team.name}</div>
              <div className="text-xs text-muted-foreground">{match.home_team.code}</div>
            </div>

            <div className="flex flex-col items-center">
              {isFinished ? (
                <div className="text-2xl font-bold text-primary">
                  {match.home_score} - {match.away_score}
                </div>
              ) : (
                <div className="text-lg font-bold text-muted-foreground">VS</div>
              )}
            </div>

            <div className="flex-1 text-center">
              <div className="text-2xl mb-1">{getFlag(match.away_team.code)}</div>
              <div className="font-semibold text-sm">{match.away_team.name}</div>
              <div className="text-xs text-muted-foreground">{match.away_team.code}</div>
            </div>
          </div>

          {/* Bet Status or Button */}
          <div className="mt-4">
            {hasBet && existingBet ? (
              <div className="flex flex-col gap-2 p-2 rounded-lg bg-primary/10 border border-primary/30">
                <div className="flex items-center justify-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  <span className="text-sm text-foreground">
                    Tu prediccion: {existingBet.predicted_home_score} - {existingBet.predicted_away_score}
                  </span>
                </div>
                {existingBet.predicted_scorers && existingBet.predicted_scorers.length > 0 && (
                  <div className="text-xs text-center text-muted-foreground">
                    Goleadores: {existingBet.predicted_scorers.map(s => s.player?.name).join(', ')}
                  </div>
                )}
              </div>
            ) : isPast || isFinished || isLive ? (
              <div className="text-center text-sm text-muted-foreground">
                {isFinished ? 'Partido finalizado' : isLive ? 'Partido en curso' : 'Predicciones cerradas'}
              </div>
            ) : (
              <Button 
                onClick={() => setOpen(true)}
                className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90"
              >
                <Trophy className="mr-2 h-4 w-4" />
                Hacer Prediccion
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Bet Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-card border-border max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-foreground">Hacer Prediccion</DialogTitle>
            <DialogDescription>
              {match.home_team.name} vs {match.away_team.name}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Score Prediction */}
            <div>
              <h4 className="text-sm font-medium mb-3">Marcador</h4>
              <div className="flex items-center justify-center gap-4">
                <div className="flex flex-col items-center gap-2">
                  <span className="text-sm font-medium">{match.home_team.code}</span>
                  <Input
                    type="number"
                    min="0"
                    max="20"
                    value={homeScore}
                    onChange={(e) => setHomeScore(parseInt(e.target.value) || 0)}
                    className="w-16 text-center bg-input border-border"
                  />
                </div>
                <span className="text-xl font-bold text-muted-foreground">-</span>
                <div className="flex flex-col items-center gap-2">
                  <span className="text-sm font-medium">{match.away_team.code}</span>
                  <Input
                    type="number"
                    min="0"
                    max="20"
                    value={awayScore}
                    onChange={(e) => setAwayScore(parseInt(e.target.value) || 0)}
                    className="w-16 text-center bg-input border-border"
                  />
                </div>
              </div>
            </div>

            {/* Scorers Prediction */}
            {(homePlayers.length > 0 || awayPlayers.length > 0) && (
              <div>
                <h4 className="text-sm font-medium mb-3">Goleadores (opcional)</h4>
                <div className="grid grid-cols-2 gap-4">
                  {/* Home Team Players */}
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">{match.home_team.name}</p>
                    <ScrollArea className="h-40 rounded-md border border-border p-2">
                      {homePlayers.length === 0 ? (
                        <p className="text-xs text-muted-foreground text-center py-4">No hay jugadores</p>
                      ) : (
                        <div className="space-y-2">
                          {homePlayers.map(player => (
                            <label key={player.id} className="flex items-center gap-2 cursor-pointer">
                              <Checkbox
                                checked={selectedScorers.includes(player.id)}
                                onCheckedChange={() => handleScorerToggle(player.id)}
                              />
                              <span className="text-sm">{player.name}</span>
                              {player.number && (
                                <span className="text-xs text-muted-foreground">#{player.number}</span>
                              )}
                            </label>
                          ))}
                        </div>
                      )}
                    </ScrollArea>
                  </div>
                  
                  {/* Away Team Players */}
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">{match.away_team.name}</p>
                    <ScrollArea className="h-40 rounded-md border border-border p-2">
                      {awayPlayers.length === 0 ? (
                        <p className="text-xs text-muted-foreground text-center py-4">No hay jugadores</p>
                      ) : (
                        <div className="space-y-2">
                          {awayPlayers.map(player => (
                            <label key={player.id} className="flex items-center gap-2 cursor-pointer">
                              <Checkbox
                                checked={selectedScorers.includes(player.id)}
                                onCheckedChange={() => handleScorerToggle(player.id)}
                              />
                              <span className="text-sm">{player.name}</span>
                              {player.number && (
                                <span className="text-xs text-muted-foreground">#{player.number}</span>
                              )}
                            </label>
                          ))}
                        </div>
                      )}
                    </ScrollArea>
                  </div>
                </div>
              </div>
            )}

            {/* Scoring Info */}
            <div className="p-3 rounded-lg bg-muted/50 space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium mb-2">
                <Info className="h-4 w-4" />
                Sistema de Puntos
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                <span className="text-muted-foreground">Marcador exacto:</span>
                <span className="text-primary font-bold">{POINTS.EXACT_SCORE} pts</span>
                
                <span className="text-muted-foreground">Ganador correcto:</span>
                <span className="text-primary font-bold">{POINTS.CORRECT_WINNER} pts</span>
                
                <span className="text-muted-foreground">Empate correcto:</span>
                <span className="text-primary font-bold">{POINTS.CORRECT_DRAW} pts</span>
                
                <span className="text-muted-foreground">Goles de un equipo:</span>
                <span className="text-primary font-bold">{POINTS.PARTIAL_SCORE} pt</span>
                
                <span className="text-muted-foreground">Por cada goleador:</span>
                <span className="text-primary font-bold">{POINTS.SCORER_CORRECT} pt</span>
                
                <span className="text-muted-foreground">Todos los goleadores:</span>
                <span className="text-primary font-bold">{POINTS.ALL_SCORERS} pts</span>
              </div>
            </div>

            {error && (
              <p className="text-sm text-destructive text-center">{error}</p>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleBet}
              disabled={loading}
              className="bg-primary text-primary-foreground"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Guardando...
                </>
              ) : (
                'Confirmar Prediccion'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

function getFlag(code: string): string {
  const flags: Record<string, string> = {
    MEX: '🇲🇽', CAN: '🇨🇦', ECU: '🇪🇨', JAM: '🇯🇲',
    USA: '🇺🇸', ENG: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', IRN: '🇮🇷', WAL: '🏴󠁧󠁢󠁷󠁬󠁳󠁿',
    ARG: '🇦🇷', POL: '🇵🇱', KSA: '🇸🇦', PER: '🇵🇪',
    FRA: '🇫🇷', DEN: '🇩🇰', TUN: '🇹🇳', MLI: '🇲🇱',
    ESP: '🇪🇸', GER: '🇩🇪', JPN: '🇯🇵', CRC: '🇨🇷',
    BEL: '🇧🇪', CRO: '🇭🇷', MAR: '🇲🇦', UKR: '🇺🇦',
    BRA: '🇧🇷', SUI: '🇨🇭', SRB: '🇷🇸', CMR: '🇨🇲',
    POR: '🇵🇹', URU: '🇺🇾', KOR: '🇰🇷', GHA: '🇬🇭',
    NED: '🇳🇱', SEN: '🇸🇳', QAT: '🇶🇦', PAN: '🇵🇦',
    ITA: '🇮🇹', COL: '🇨🇴', NGA: '🇳🇬', PAR: '🇵🇾',
    AUS: '🇦🇺', CHI: '🇨🇱', ALG: '🇩🇿', EGY: '🇪🇬',
    SWE: '🇸🇪', AUT: '🇦🇹', VEN: '🇻🇪', NZL: '🇳🇿',
  }
  return flags[code] || '🏳️'
}
