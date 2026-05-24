// ─── Domain Types ───────────────────────────────────────────────────────────

export interface Fencer {
  id: string
  name: string
}

/** Canonical storage: fencerAId always has the lower fencer-array index. */
export interface Match {
  fencerAId: string
  fencerBId: string
  scoreA: number
  scoreB: number
  /** null = incomplete (clean state) */
  winnerId: string | null
}

export interface FencerStats {
  index1: number       // win ratio (won / completed), 2 decimal places
  index2: number       // score differential (scored – conceded)
  givenHits: number    // total points scored
  placement: number    // 1-based rank
}

export interface TournamentState {
  fencers: Fencer[]
  matches: Match[]
  pointsPerBout: number
}

// ─── Modal State (discriminated union) ──────────────────────────────────────

export type ModalState =
  | { type: 'addFencer' }
  | { type: 'fencer'; fencerId: string }
  | { type: 'matchEntry'; fencerAId: string; fencerBId: string }
  | { type: 'pointsConfig' }
  | { type: 'clearMatches' }
  | { type: 'deleteMatch'; fencerAId: string; fencerBId: string }
  | { type: 'deleteFencer'; fencerId: string }
