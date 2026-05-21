'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ChevronDown, ChevronUp, Trophy, Target, Star, Medal, Shield, Goal } from 'lucide-react'
import { POINTS, SPECIAL_POINTS } from '@/lib/types'

export function RulesCard() {
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <Card className="bg-card border-border overflow-hidden">
      <CardHeader 
        className="cursor-pointer hover:bg-muted/50 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Trophy className="h-5 w-5 text-primary" />
            Reglas de la Polla Mundialista
          </CardTitle>
          <Button variant="ghost" size="sm">
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>
      </CardHeader>
      
      {isExpanded && (
        <CardContent className="space-y-6 pt-0">
          {/* Sistema de Puntos */}
          <div>
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Target className="h-4 w-4 text-secondary" />
              Sistema de Puntos - Por Partido
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border">
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-primary" />
                  <span className="text-sm text-foreground">Adivinar marcador exacto</span>
                </div>
                <span className="font-bold text-primary">{POINTS.EXACT_SCORE} pts</span>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border">
                <div className="flex items-center gap-2">
                  <Medal className="h-4 w-4 text-secondary" />
                  <span className="text-sm text-foreground">Adivinar ganador del partido</span>
                </div>
                <span className="font-bold text-secondary">{POINTS.CORRECT_WINNER} pts</span>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border">
                <div className="flex items-center gap-2">
                  <Medal className="h-4 w-4 text-secondary" />
                  <span className="text-sm text-foreground">Adivinar empate (sin exacto)</span>
                </div>
                <span className="font-bold text-secondary">{POINTS.CORRECT_DRAW} pts</span>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border">
                <div className="flex items-center gap-2">
                  <Goal className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-foreground">Goles de un solo equipo</span>
                </div>
                <span className="font-bold text-muted-foreground">{POINTS.PARTIAL_SCORE} pt</span>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border">
                <div className="flex items-center gap-2">
                  <Goal className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-foreground">Por cada goleador acertado</span>
                </div>
                <span className="font-bold text-muted-foreground">{POINTS.SCORER_CORRECT} pt</span>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border">
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-primary" />
                  <span className="text-sm text-foreground">Todos los goleadores (+2 goles)</span>
                </div>
                <span className="font-bold text-primary">{POINTS.ALL_SCORERS} pts</span>
              </div>
            </div>
          </div>

          {/* Bonos Extra */}
          <div>
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Trophy className="h-4 w-4 text-primary" />
              Bonos Extra - Apuestas Especiales
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-primary/10 border border-primary/20">
                <div className="flex items-center gap-2">
                  <Trophy className="h-4 w-4 text-primary" />
                  <span className="text-sm text-foreground">Campeon del Mundial</span>
                </div>
                <span className="font-bold text-primary">{SPECIAL_POINTS.CHAMPION} pts</span>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/10 border border-secondary/20">
                <div className="flex items-center gap-2">
                  <Medal className="h-4 w-4 text-secondary" />
                  <span className="text-sm text-foreground">Subcampeon del Mundial</span>
                </div>
                <span className="font-bold text-secondary">{SPECIAL_POINTS.RUNNER_UP} pts</span>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-primary/10 border border-primary/20">
                <div className="flex items-center gap-2">
                  <Goal className="h-4 w-4 text-primary" />
                  <span className="text-sm text-foreground">Goleador del Mundial</span>
                </div>
                <span className="font-bold text-primary">{SPECIAL_POINTS.TOP_SCORER} pts</span>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-primary/10 border border-primary/20">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-primary" />
                  <span className="text-sm text-foreground">Valla menos vencida</span>
                </div>
                <span className="font-bold text-primary">{SPECIAL_POINTS.LEAST_GOALS_CONCEDED} pts</span>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/10 border border-secondary/20">
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-secondary" />
                  <span className="text-sm text-foreground">Resultado exacto en semifinal</span>
                </div>
                <span className="font-bold text-secondary">{SPECIAL_POINTS.SEMIFINAL_EXACT} pts</span>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-primary/10 border border-primary/20">
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-primary" />
                  <span className="text-sm text-foreground">Resultado exacto en final</span>
                </div>
                <span className="font-bold text-primary">{SPECIAL_POINTS.FINAL_EXACT} pts</span>
              </div>
            </div>
          </div>

          {/* Notas importantes */}
          <div className="p-4 rounded-lg bg-muted/30 border border-border">
            <h4 className="font-medium text-foreground mb-2">Notas importantes:</h4>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>Las apuestas se cierran al comenzar cada partido</li>
              <li>Las apuestas especiales tienen fecha limite configurada por el admin</li>
              <li>Si un partido totalmente incorrecto: 0 puntos</li>
              <li>Los puntos se acumulan automaticamente al finalizar cada partido</li>
            </ul>
          </div>
        </CardContent>
      )}
    </Card>
  )
}
