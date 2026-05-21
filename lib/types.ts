export interface Team {
  id: string
  name: string
  code: string
  flag_url: string | null
  group_name: string | null
}

export interface Player {
  id: string
  name: string
  team_id: string
  number: number | null
  position: string | null
  created_at: string
  team?: Team
}

export interface Match {
  id: string
  home_team_id: string
  away_team_id: string
  match_date: string
  home_score: number | null
  away_score: number | null
  status: 'pending' | 'live' | 'finished'
  stage: 'groups' | 'round_of_16' | 'quarter_finals' | 'semi_finals' | 'third_place' | 'final'
  created_at: string
  home_team?: Team
  away_team?: Team
  scorers?: MatchScorer[]
}

export interface MatchScorer {
  id: string
  match_id: string
  player_id: string
  minute: number | null
  created_at: string
  player?: Player
}

export interface User {
  id: string
  username: string
  points: number
  is_admin: boolean
  created_at: string
}

export interface Bet {
  id: string
  user_id: string
  match_id: string
  predicted_home_score: number
  predicted_away_score: number
  points_bet: number
  points_won: number
  status: 'pending' | 'won_exact' | 'won_winner' | 'won_draw' | 'won_partial' | 'lost'
  points_exact_score: number
  points_winner: number
  points_partial: number
  points_scorers: number
  points_all_scorers: number
  created_at: string
  match?: Match
  user?: User
  predicted_scorers?: BetPredictedScorer[]
}

export interface BetPredictedScorer {
  id: string
  bet_id: string
  player_id: string
  created_at: string
  player?: Player
}

export interface LeaderboardEntry {
  rank: number
  user: User
  total_bets: number
  won_bets: number
  exact_predictions: number
}

// Scoring system constants
export const POINTS = {
  EXACT_SCORE: 5,        // Adivinar marcador exacto
  CORRECT_WINNER: 3,     // Adivinar ganador del partido
  CORRECT_DRAW: 3,       // Adivinar empate (sin marcador exacto)
  PARTIAL_SCORE: 1,      // Adivinar goles de un solo equipo
  SCORER_CORRECT: 1,     // Adivinar un goleador
  ALL_SCORERS: 6,        // Adivinar todos los goleadores (si hay mas de 2 goles)
}
