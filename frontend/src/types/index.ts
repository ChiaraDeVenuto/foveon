export interface SpeedResult {
  session_id: string
  text_id: string
  word_count: number
  reading_time_s: number
  wpm: number
  comprehension_score: number
  regressions: number
}

export interface PeripheralResult {
  session_id: string
  distance_px: number
  side: string
  correct: boolean
  response_time_ms: number
}

export interface RSVPResult {
  session_id: string
  words_count: number
  speed_wpm: number
  comprehension_score: number
}

export interface TrainingSession {
  session_id: string
  speed_results: SpeedResult[]
  peripheral_results: PeripheralResult[]
  rsvp_results: RSVPResult[]
  avg_wpm: number
  avg_comprehension: number
  total_exercises: number
}

export interface PatternAnalysis {
  reading_speed_wpm: number
  comprehension_pct: number
  peripheral_accuracy: string
  weak_area: string
  pattern_description: string
  raw_analysis: string
}

export interface CoachRecommendation {
  techniques: Technique[]
  focus_area: string
  explanation: string
  raw_coaching: string
}

export interface Technique {
  name: string
  description: string
  why_helps: string
  difficulty: string
  time_to_see_improvement: string
}

export interface Drill {
  name: string
  description: string
  difficulty: string
  duration_minutes: number
  instructions: string[]
  goal: string
  tags: string[]
}

export interface DrillSet {
  drills: Drill[]
  focus: string
  session_summary: string
}

export interface AnalysisResponse {
  session_id: string
  patterns: PatternAnalysis
  recommendations: CoachRecommendation
  drills: DrillSet
}

export interface ProgressData {
  total_sessions: number
  avg_wpm: number
  avg_comprehension: number
  avg_peripheral_accuracy: number
  wpm_history: number[]
  comprehension_history: number[]
  peripheral_history: number[]
}
