import type { TournamentState, Match, Fencer } from '../types'

const COOKIE_NAME = 'fsc-tableau-state'
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365 // 1 year in seconds

/** Compact serialisation format kept well under the 4 KB cookie limit. */
interface CompactState {
  ppb: number
  f: string[]
  /** key = "lowerIdx-higherIdx", value = [scoreA, scoreB, winnerIdx (0|1)] */
  m: Record<string, [number, number, 0 | 1]>
}

export function saveToCookie(state: TournamentState): void {
  const fNames = state.fencers.map(f => f.name)
  const fIds = state.fencers.map(f => f.id)

  const m: CompactState['m'] = {}
  for (const match of state.matches) {
    if (match.winnerId === null) continue // skip incomplete matches (clean state)
    const idxA = fIds.indexOf(match.fencerAId)
    const idxB = fIds.indexOf(match.fencerBId)
    if (idxA === -1 || idxB === -1) continue
    const key = `${idxA}-${idxB}`
    const winner: 0 | 1 = match.winnerId === match.fencerAId ? 0 : 1
    m[key] = [match.scoreA, match.scoreB, winner]
  }

  const compact: CompactState = { ppb: state.pointsPerBout, f: fNames, m }
  const json = JSON.stringify(compact)
  document.cookie = `${COOKIE_NAME}=${encodeURIComponent(json)}; max-age=${COOKIE_MAX_AGE}; path=/; SameSite=Strict`
}

export function loadFromCookie(): TournamentState | null {
  const entry = document.cookie
    .split('; ')
    .find(row => row.startsWith(`${COOKIE_NAME}=`))

  if (!entry) return null

  try {
    const json = decodeURIComponent(entry.slice(COOKIE_NAME.length + 1))
    const compact: CompactState = JSON.parse(json)

    const fencers: Fencer[] = compact.f.map(name => ({
      id: crypto.randomUUID(),
      name,
    }))

    const ppb = compact.ppb ?? 5
    const halfScore = Math.floor(ppb / 2)

    // Build all clean matches first
    const matches: Match[] = []
    for (let i = 0; i < fencers.length; i++) {
      for (let j = i + 1; j < fencers.length; j++) {
        matches.push({
          fencerAId: fencers[i].id,
          fencerBId: fencers[j].id,
          scoreA: halfScore,
          scoreB: halfScore,
          winnerId: null,
        })
      }
    }

    // Apply saved results
    for (const [key, [scoreA, scoreB, winnerIdx]] of Object.entries(compact.m)) {
      const [ia, ib] = key.split('-').map(Number)
      const match = matches.find(
        m => m.fencerAId === fencers[ia]?.id && m.fencerBId === fencers[ib]?.id,
      )
      if (match) {
        match.scoreA = scoreA
        match.scoreB = scoreB
        match.winnerId = winnerIdx === 0 ? fencers[ia].id : fencers[ib].id
      }
    }

    return { fencers, matches, pointsPerBout: ppb }
  } catch {
    return null
  }
}
