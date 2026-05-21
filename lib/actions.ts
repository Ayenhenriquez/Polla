'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { getSession } from '@/lib/auth'
import { POINTS } from '@/lib/types'

export async function placeBetAction(
  matchId: string,
  predictedHomeScore: number,
  predictedAwayScore: number,
  predictedScorerIds: string[]
) {
  const session = await getSession()
  if (!session) {
    return { error: 'No autorizado' }
  }
  
  const supabase = await createClient()
  
  // Get user profile
  const { data: userProfile } = await supabase
    .from('users')
    .select('*')
    .eq('id', session.userId)
    .single()
  
  if (!userProfile) {
    return { error: 'Perfil no encontrado' }
  }
  
  // Check if match is still available for betting
  const { data: match } = await supabase
    .from('matches')
    .select('*')
    .eq('id', matchId)
    .single()
  
  if (!match || match.status !== 'pending') {
    return { error: 'El partido ya no acepta apuestas' }
  }
  
  // Check if match date has passed
  if (new Date(match.match_date) < new Date()) {
    return { error: 'El partido ya comenzo' }
  }
  
  // Check if user already bet on this match
  const { data: existingBet } = await supabase
    .from('bets')
    .select('id')
    .eq('user_id', session.userId)
    .eq('match_id', matchId)
    .single()
  
  if (existingBet) {
    return { error: 'Ya apostaste en este partido' }
  }
  
  // Create bet (no points deduction in new system)
  const { data: newBet, error: betError } = await supabase
    .from('bets')
    .insert({
      user_id: session.userId,
      match_id: matchId,
      predicted_home_score: predictedHomeScore,
      predicted_away_score: predictedAwayScore,
      points_bet: 0, // No points bet in new system
    })
    .select('id')
    .single()
  
  if (betError) {
    return { error: betError.message }
  }
  
  // Insert predicted scorers
  if (predictedScorerIds.length > 0 && newBet) {
    const scorersToInsert = predictedScorerIds.map(playerId => ({
      bet_id: newBet.id,
      player_id: playerId,
    }))
    
    await supabase
      .from('bet_predicted_scorers')
      .insert(scorersToInsert)
  }
  
  revalidatePath('/dashboard')
  return { success: true }
}

export async function createMatchAction(
  homeTeamId: string,
  awayTeamId: string,
  matchDate: string,
  stage: string
) {
  const session = await getSession()
  if (!session?.isAdmin) {
    return { error: 'Solo el administrador puede crear partidos' }
  }
  
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('matches')
    .insert({
      home_team_id: homeTeamId,
      away_team_id: awayTeamId,
      match_date: matchDate,
      stage: stage,
    })
  
  if (error) {
    return { error: error.message }
  }
  
  revalidatePath('/admin')
  return { success: true }
}

export async function addPlayerAction(
  name: string,
  teamId: string,
  number?: number,
  position?: string
) {
  const session = await getSession()
  if (!session?.isAdmin) {
    return { error: 'Solo el administrador puede agregar jugadores' }
  }
  
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('players')
    .insert({
      name,
      team_id: teamId,
      number: number || null,
      position: position || null,
    })
    .select('*')
    .single()
  
  if (error) {
    return { error: error.message }
  }
  
  revalidatePath('/admin')
  return { success: true, player: data }
}

export async function setMatchResultAction(
  matchId: string,
  homeScore: number,
  awayScore: number,
  scorerIds: string[] // Array of player IDs who scored
) {
  const session = await getSession()
  if (!session?.isAdmin) {
    return { error: 'Solo el administrador puede establecer resultados' }
  }
  
  const supabase = await createClient()
  
  // Update match result
  const { error: matchError } = await supabase
    .from('matches')
    .update({
      home_score: homeScore,
      away_score: awayScore,
      status: 'finished',
    })
    .eq('id', matchId)
  
  if (matchError) {
    return { error: matchError.message }
  }
  
  // Delete existing scorers and add new ones
  await supabase
    .from('match_scorers')
    .delete()
    .eq('match_id', matchId)
  
  if (scorerIds.length > 0) {
    const scorersToInsert = scorerIds.map(playerId => ({
      match_id: matchId,
      player_id: playerId,
    }))
    
    await supabase
      .from('match_scorers')
      .insert(scorersToInsert)
  }
  
  // Get all bets for this match with predicted scorers
  const { data: bets } = await supabase
    .from('bets')
    .select(`
      *,
      bet_predicted_scorers (
        player_id
      )
    `)
    .eq('match_id', matchId)
  
  const totalGoals = homeScore + awayScore
  const actualScorerIds = new Set(scorerIds)
  
  if (bets) {
    for (const bet of bets) {
      let pointsExactScore = 0
      let pointsWinner = 0
      let pointsPartial = 0
      let pointsScorers = 0
      let pointsAllScorers = 0
      let status: 'won_exact' | 'won_winner' | 'won_draw' | 'won_partial' | 'lost' = 'lost'
      
      const actualWinner = homeScore > awayScore ? 'home' : homeScore < awayScore ? 'away' : 'draw'
      const predictedWinner = bet.predicted_home_score > bet.predicted_away_score ? 'home' 
        : bet.predicted_home_score < bet.predicted_away_score ? 'away' : 'draw'
      
      // 1. Check for exact score (5 points)
      if (bet.predicted_home_score === homeScore && bet.predicted_away_score === awayScore) {
        pointsExactScore = POINTS.EXACT_SCORE
        status = 'won_exact'
      }
      // 2. Check for correct winner/draw (3 points) - only if not exact
      else if (predictedWinner === actualWinner) {
        if (actualWinner === 'draw') {
          pointsWinner = POINTS.CORRECT_DRAW
          status = 'won_draw'
        } else {
          pointsWinner = POINTS.CORRECT_WINNER
          status = 'won_winner'
        }
      }
      // 3. Check for partial score (1 point for each correct team score)
      else {
        if (bet.predicted_home_score === homeScore) {
          pointsPartial += POINTS.PARTIAL_SCORE
          status = 'won_partial'
        }
        if (bet.predicted_away_score === awayScore) {
          pointsPartial += POINTS.PARTIAL_SCORE
          status = 'won_partial'
        }
      }
      
      // 4. Check scorers predictions
      const predictedScorerIds = (bet.bet_predicted_scorers || []).map((ps: { player_id: string }) => ps.player_id)
      const predictedSet = new Set(predictedScorerIds)
      
      let correctScorers = 0
      for (const scorerId of predictedScorerIds) {
        if (actualScorerIds.has(scorerId)) {
          correctScorers++
        }
      }
      
      // Points for each correct scorer
      pointsScorers = correctScorers * POINTS.SCORER_CORRECT
      
      // Bonus for all scorers (only if more than 2 goals)
      if (totalGoals > 2 && predictedSet.size > 0) {
        // Check if user predicted ALL actual scorers
        let gotAllScorers = true
        for (const actualScorer of actualScorerIds) {
          if (!predictedSet.has(actualScorer)) {
            gotAllScorers = false
            break
          }
        }
        if (gotAllScorers && actualScorerIds.size > 0) {
          pointsAllScorers = POINTS.ALL_SCORERS
        }
      }
      
      const totalPointsWon = pointsExactScore + pointsWinner + pointsPartial + pointsScorers + pointsAllScorers
      
      // Update bet with detailed points
      await supabase
        .from('bets')
        .update({
          status: totalPointsWon > 0 ? status : 'lost',
          points_won: totalPointsWon,
          points_exact_score: pointsExactScore,
          points_winner: pointsWinner,
          points_partial: pointsPartial,
          points_scorers: pointsScorers,
          points_all_scorers: pointsAllScorers,
        })
        .eq('id', bet.id)
      
      // Add points to user
      if (totalPointsWon > 0) {
        const { data: userData } = await supabase
          .from('users')
          .select('points')
          .eq('id', bet.user_id)
          .single()
        
        if (userData) {
          await supabase
            .from('users')
            .update({ points: userData.points + totalPointsWon })
            .eq('id', bet.user_id)
        }
      }
    }
  }
  
  revalidatePath('/admin')
  revalidatePath('/dashboard')
  revalidatePath('/leaderboard')
  return { success: true }
}

export async function deleteUserAction(userId: string) {
  const session = await getSession()
  if (!session?.isAdmin) {
    return { error: 'Solo el administrador puede eliminar usuarios' }
  }
  
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('users')
    .delete()
    .eq('id', userId)
  
  if (error) {
    return { error: error.message }
  }
  
  revalidatePath('/admin')
  return { success: true }
}

export async function deleteMatchAction(matchId: string) {
  const session = await getSession()
  if (!session?.isAdmin) {
    return { error: 'Solo el administrador puede eliminar partidos' }
  }
  
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('matches')
    .delete()
    .eq('id', matchId)
  
  if (error) {
    return { error: error.message }
  }
  
  revalidatePath('/admin')
  return { success: true }
}

export async function deletePlayerAction(playerId: string) {
  const session = await getSession()
  if (!session?.isAdmin) {
    return { error: 'Solo el administrador puede eliminar jugadores' }
  }
  
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('players')
    .delete()
    .eq('id', playerId)
  
  if (error) {
    return { error: error.message }
  }
  
  revalidatePath('/admin')
  return { success: true }
}
