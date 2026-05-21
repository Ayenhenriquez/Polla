'use client'

import { useState } from 'react'
import { createMatchAction, setMatchResultAction, deleteMatchAction, addPlayerAction, deletePlayerAction } from '@/lib/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Plus, Loader2, Trophy, Trash2, Edit, Users } from 'lucide-react'
import type { Team, Match, Player } from '@/lib/types'

interface AdminMatchesClientProps {
  teams: Team[]
  matches: (Match & { home_team: Team; away_team: Team; bets_count: number })[]
  players: Player[]
}

export function AdminMatchesClient({ teams, matches, players }: AdminMatchesClientProps) {
  const [createOpen, setCreateOpen] = useState(false)
  const [resultOpen, setResultOpen] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [playerOpen, setPlayerOpen] = useState(false)
  
  const [homeTeamId, setHomeTeamId] = useState('')
  const [awayTeamId, setAwayTeamId] = useState('')
  const [matchDate, setMatchDate] = useState('')
  const [stage, setStage] = useState('groups')
  const [homeScore, setHomeScore] = useState(0)
  const [awayScore, setAwayScore] = useState(0)
  const [selectedScorers, setSelectedScorers] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  // Player form
  const [playerName, setPlayerName] = useState('')
  const [playerTeamId, setPlayerTeamId] = useState('')
  const [playerNumber, setPlayerNumber] = useState('')

  const stages = [
    { value: 'groups', label: 'Fase de Grupos' },
    { value: 'round_of_16', label: 'Octavos de Final' },
    { value: 'quarter_finals', label: 'Cuartos de Final' },
    { value: 'semi_finals', label: 'Semifinales' },
    { value: 'third_place', label: 'Tercer Puesto' },
    { value: 'final', label: 'Final' },
  ]

  const handleCreate = async () => {
    setError('')
    setLoading(true)

    const result = await createMatchAction(homeTeamId, awayTeamId, matchDate, stage)

    if (result.error) {
      setError(result.error)
      setLoading(false)
      return
    }

    setCreateOpen(false)
    setLoading(false)
    setHomeTeamId('')
    setAwayTeamId('')
    setMatchDate('')
    setStage('groups')
  }

  const handleSetResult = async (matchId: string) => {
    setError('')
    setLoading(true)

    const result = await setMatchResultAction(matchId, homeScore, awayScore, selectedScorers)

    if (result.error) {
      setError(result.error)
      setLoading(false)
      return
    }

    setResultOpen(null)
    setLoading(false)
    setHomeScore(0)
    setAwayScore(0)
    setSelectedScorers([])
  }

  const handleDelete = async (matchId: string) => {
    const result = await deleteMatchAction(matchId)
    if (result.error) {
      alert(result.error)
    }
    setDeleteId(null)
  }

  const handleAddPlayer = async () => {
    setError('')
    setLoading(true)

    const result = await addPlayerAction(
      playerName,
      playerTeamId,
      playerNumber ? parseInt(playerNumber) : undefined
    )

    if (result.error) {
      setError(result.error)
      setLoading(false)
      return
    }

    setPlayerName('')
    setPlayerNumber('')
    setLoading(false)
  }

  const handleDeletePlayer = async (playerId: string) => {
    await deletePlayerAction(playerId)
  }

  const handleScorerToggle = (playerId: string) => {
    setSelectedScorers(prev => 
      prev.includes(playerId) 
        ? prev.filter(id => id !== playerId)
        : [...prev, playerId]
    )
  }

  const getFlag = (code: string): string => {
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

  const groupedTeams = teams.reduce((acc, team) => {
    const group = team.group_name || 'Sin grupo'
    if (!acc[group]) acc[group] = []
    acc[group].push(team)
    return acc
  }, {} as Record<string, Team[]>)

  const playersByTeam = players.reduce((acc, player) => {
    if (!acc[player.team_id]) acc[player.team_id] = []
    acc[player.team_id].push(player)
    return acc
  }, {} as Record<string, Player[]>)

  return (
    <div className="space-y-6">
      <Tabs defaultValue="matches" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="matches">Partidos</TabsTrigger>
          <TabsTrigger value="players">Jugadores</TabsTrigger>
        </TabsList>

        <TabsContent value="matches" className="space-y-6">
          {/* Create Match Dialog */}
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-primary-foreground">
                <Plus className="mr-2 h-4 w-4" />
                Crear Partido
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border max-w-lg">
              <DialogHeader>
                <DialogTitle className="text-foreground">Crear Nuevo Partido</DialogTitle>
                <DialogDescription>
                  Selecciona los equipos, fecha y etapa del torneo
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Equipo Local</label>
                    <Select value={homeTeamId} onValueChange={setHomeTeamId}>
                      <SelectTrigger className="bg-input border-border">
                        <SelectValue placeholder="Seleccionar" />
                      </SelectTrigger>
                      <SelectContent className="bg-card border-border max-h-60">
                        {Object.entries(groupedTeams).sort().map(([group, groupTeams]) => (
                          <div key={group}>
                            <div className="px-2 py-1 text-xs text-muted-foreground font-medium">
                              Grupo {group}
                            </div>
                            {groupTeams.map((team) => (
                              <SelectItem key={team.id} value={team.id}>
                                {getFlag(team.code)} {team.name}
                              </SelectItem>
                            ))}
                          </div>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Equipo Visitante</label>
                    <Select value={awayTeamId} onValueChange={setAwayTeamId}>
                      <SelectTrigger className="bg-input border-border">
                        <SelectValue placeholder="Seleccionar" />
                      </SelectTrigger>
                      <SelectContent className="bg-card border-border max-h-60">
                        {Object.entries(groupedTeams).sort().map(([group, groupTeams]) => (
                          <div key={group}>
                            <div className="px-2 py-1 text-xs text-muted-foreground font-medium">
                              Grupo {group}
                            </div>
                            {groupTeams.map((team) => (
                              <SelectItem key={team.id} value={team.id}>
                                {getFlag(team.code)} {team.name}
                              </SelectItem>
                            ))}
                          </div>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Fecha y Hora</label>
                  <Input
                    type="datetime-local"
                    value={matchDate}
                    onChange={(e) => setMatchDate(e.target.value)}
                    className="bg-input border-border"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Etapa</label>
                  <Select value={stage} onValueChange={setStage}>
                    <SelectTrigger className="bg-input border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      {stages.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {error && <p className="text-sm text-destructive">{error}</p>}
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setCreateOpen(false)}>
                  Cancelar
                </Button>
                <Button
                  onClick={handleCreate}
                  disabled={loading || !homeTeamId || !awayTeamId || !matchDate || homeTeamId === awayTeamId}
                  className="bg-primary text-primary-foreground"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creando...
                    </>
                  ) : (
                    'Crear Partido'
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Matches List */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Partidos Programados</CardTitle>
              <CardDescription>
                {matches.length} partidos en el torneo
              </CardDescription>
            </CardHeader>
            <CardContent>
              {matches.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">
                  No hay partidos creados. Crea el primero.
                </p>
              ) : (
                <div className="space-y-3">
                  {matches.map((match) => {
                    const matchHomePlayers = playersByTeam[match.home_team_id] || []
                    const matchAwayPlayers = playersByTeam[match.away_team_id] || []
                    
                    return (
                      <div
                        key={match.id}
                        className={`p-4 rounded-lg border ${match.status === 'finished' ? 'bg-muted/30 border-border' : 'bg-card border-primary/30'}`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="text-center">
                              <div className="text-xl">{getFlag(match.home_team.code)}</div>
                              <div className="text-xs font-medium text-foreground">{match.home_team.code}</div>
                            </div>
                            
                            {match.status === 'finished' ? (
                              <div className="text-xl font-bold text-primary">
                                {match.home_score} - {match.away_score}
                              </div>
                            ) : (
                              <div className="text-lg font-bold text-muted-foreground">VS</div>
                            )}
                            
                            <div className="text-center">
                              <div className="text-xl">{getFlag(match.away_team.code)}</div>
                              <div className="text-xs font-medium text-foreground">{match.away_team.code}</div>
                            </div>
                          </div>

                          <div className="text-right text-sm text-muted-foreground">
                            <div>{new Date(match.match_date).toLocaleDateString('es-ES')}</div>
                            <div>{new Date(match.match_date).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}</div>
                            <div className="text-xs">{match.bets_count} predicciones</div>
                          </div>

                          <div className="flex items-center gap-2">
                            {match.status === 'pending' && (
                              <Dialog open={resultOpen === match.id} onOpenChange={(o) => {
                                setResultOpen(o ? match.id : null)
                                if (!o) {
                                  setSelectedScorers([])
                                  setHomeScore(0)
                                  setAwayScore(0)
                                }
                              }}>
                                <DialogTrigger asChild>
                                  <Button size="sm" variant="outline" className="text-secondary border-secondary">
                                    <Edit className="h-4 w-4 mr-1" />
                                    Resultado
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="bg-card border-border max-w-2xl">
                                  <DialogHeader>
                                    <DialogTitle className="text-foreground">Registrar Resultado</DialogTitle>
                                    <DialogDescription>
                                      {match.home_team.name} vs {match.away_team.name}
                                    </DialogDescription>
                                  </DialogHeader>

                                  <div className="space-y-6 py-4">
                                    {/* Score Input */}
                                    <div className="flex items-center justify-center gap-4">
                                      <div className="flex flex-col items-center gap-2">
                                        <span className="text-lg">{getFlag(match.home_team.code)}</span>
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
                                        <span className="text-lg">{getFlag(match.away_team.code)}</span>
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

                                    {/* Scorers Selection */}
                                    {(matchHomePlayers.length > 0 || matchAwayPlayers.length > 0) && (
                                      <div>
                                        <h4 className="text-sm font-medium mb-3">Goleadores del Partido</h4>
                                        <div className="grid grid-cols-2 gap-4">
                                          <div>
                                            <p className="text-xs text-muted-foreground mb-2">{match.home_team.name}</p>
                                            <ScrollArea className="h-40 rounded-md border border-border p-2">
                                              {matchHomePlayers.length === 0 ? (
                                                <p className="text-xs text-muted-foreground text-center py-4">No hay jugadores</p>
                                              ) : (
                                                <div className="space-y-2">
                                                  {matchHomePlayers.map(player => (
                                                    <label key={player.id} className="flex items-center gap-2 cursor-pointer">
                                                      <Checkbox
                                                        checked={selectedScorers.includes(player.id)}
                                                        onCheckedChange={() => handleScorerToggle(player.id)}
                                                      />
                                                      <span className="text-sm">{player.name}</span>
                                                    </label>
                                                  ))}
                                                </div>
                                              )}
                                            </ScrollArea>
                                          </div>
                                          <div>
                                            <p className="text-xs text-muted-foreground mb-2">{match.away_team.name}</p>
                                            <ScrollArea className="h-40 rounded-md border border-border p-2">
                                              {matchAwayPlayers.length === 0 ? (
                                                <p className="text-xs text-muted-foreground text-center py-4">No hay jugadores</p>
                                              ) : (
                                                <div className="space-y-2">
                                                  {matchAwayPlayers.map(player => (
                                                    <label key={player.id} className="flex items-center gap-2 cursor-pointer">
                                                      <Checkbox
                                                        checked={selectedScorers.includes(player.id)}
                                                        onCheckedChange={() => handleScorerToggle(player.id)}
                                                      />
                                                      <span className="text-sm">{player.name}</span>
                                                    </label>
                                                  ))}
                                                </div>
                                              )}
                                            </ScrollArea>
                                          </div>
                                        </div>
                                      </div>
                                    )}

                                    <div className="p-3 rounded-lg bg-muted/50 text-sm text-muted-foreground">
                                      <Trophy className="h-4 w-4 inline mr-2 text-primary" />
                                      Los puntos de los usuarios se calcularan automaticamente con el nuevo sistema
                                    </div>
                                  </div>

                                  {error && <p className="text-sm text-destructive">{error}</p>}

                                  <DialogFooter>
                                    <Button variant="outline" onClick={() => setResultOpen(null)}>
                                      Cancelar
                                    </Button>
                                    <Button
                                      onClick={() => handleSetResult(match.id)}
                                      disabled={loading}
                                      className="bg-secondary text-secondary-foreground"
                                    >
                                      {loading ? (
                                        <>
                                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                          Guardando...
                                        </>
                                      ) : (
                                        'Guardar Resultado'
                                      )}
                                    </Button>
                                  </DialogFooter>
                                </DialogContent>
                              </Dialog>
                            )}

                            {match.status === 'finished' && (
                              <span className="text-xs px-2 py-1 rounded-full bg-secondary/20 text-secondary">
                                Finalizado
                              </span>
                            )}

                            <Dialog open={deleteId === match.id} onOpenChange={(o) => setDeleteId(o ? match.id : null)}>
                              <DialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="bg-card border-border">
                                <DialogHeader>
                                  <DialogTitle className="text-foreground">Eliminar Partido</DialogTitle>
                                  <DialogDescription>
                                    Estas seguro de eliminar este partido? Se eliminaran todas las predicciones asociadas.
                                  </DialogDescription>
                                </DialogHeader>
                                <DialogFooter>
                                  <Button variant="outline" onClick={() => setDeleteId(null)}>
                                    Cancelar
                                  </Button>
                                  <Button
                                    variant="destructive"
                                    onClick={() => handleDelete(match.id)}
                                  >
                                    Eliminar
                                  </Button>
                                </DialogFooter>
                              </DialogContent>
                            </Dialog>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="players" className="space-y-6">
          {/* Add Player Form */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Users className="h-5 w-5" />
                Agregar Jugador
              </CardTitle>
              <CardDescription>
                Agrega jugadores a los equipos para las predicciones de goleadores
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4 items-end">
                <div className="flex-1 space-y-2">
                  <label className="text-sm font-medium">Nombre</label>
                  <Input
                    placeholder="Ej: Lionel Messi"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    className="bg-input border-border"
                  />
                </div>
                <div className="w-48 space-y-2">
                  <label className="text-sm font-medium">Equipo</label>
                  <Select value={playerTeamId} onValueChange={setPlayerTeamId}>
                    <SelectTrigger className="bg-input border-border">
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border max-h-60">
                      {teams.map((team) => (
                        <SelectItem key={team.id} value={team.id}>
                          {getFlag(team.code)} {team.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-24 space-y-2">
                  <label className="text-sm font-medium">Numero</label>
                  <Input
                    type="number"
                    placeholder="#"
                    value={playerNumber}
                    onChange={(e) => setPlayerNumber(e.target.value)}
                    className="bg-input border-border"
                  />
                </div>
                <Button 
                  onClick={handleAddPlayer}
                  disabled={loading || !playerName || !playerTeamId}
                  className="bg-primary text-primary-foreground"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                </Button>
              </div>
              {error && <p className="text-sm text-destructive mt-2">{error}</p>}
            </CardContent>
          </Card>

          {/* Players by Team */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Jugadores por Equipo</CardTitle>
              <CardDescription>
                {players.length} jugadores registrados
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {teams.map((team) => {
                  const teamPlayers = playersByTeam[team.id] || []
                  if (teamPlayers.length === 0) return null
                  
                  return (
                    <div key={team.id} className="p-3 rounded-lg border border-border">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg">{getFlag(team.code)}</span>
                        <span className="font-medium text-sm">{team.name}</span>
                        <span className="text-xs text-muted-foreground">({teamPlayers.length})</span>
                      </div>
                      <div className="space-y-1">
                        {teamPlayers.map(player => (
                          <div key={player.id} className="flex items-center justify-between text-sm">
                            <span>
                              {player.number && <span className="text-muted-foreground mr-1">#{player.number}</span>}
                              {player.name}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 text-muted-foreground hover:text-destructive"
                              onClick={() => handleDeletePlayer(player.id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
              {players.length === 0 && (
                <p className="text-center py-8 text-muted-foreground">
                  No hay jugadores registrados. Agrega el primero arriba.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
