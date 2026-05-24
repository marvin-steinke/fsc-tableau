import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import type { Fencer, Match, FencerStats, TournamentState } from '../types'
import { saveToCookie, loadFromCookie } from '../utils/cookies'

export const useTournamentStore = defineStore('tournament', () => {
  // ─── State ────────────────────────────────────────────────────────────────
  const fencers = ref<Fencer[]>([])
  const matches = ref<Match[]>([])
  const pointsPerBout = ref(5)
  const lastCompletedPair = ref<[string, string] | null>(null)
  // ─── Init: load from cookie ───────────────────────────────────────────────
  const saved = loadFromCookie()
  if (saved) {
    fencers.value = saved.fencers
    matches.value = saved.matches
    pointsPerBout.value = saved.pointsPerBout
  }

  // ─── Persistence: save on every change ───────────────────────────────────
  watch(
    () => ({
      fencers: fencers.value,
      matches: matches.value,
      pointsPerBout: pointsPerBout.value,
    }),
    (state: TournamentState) => saveToCookie(state),
    { deep: true },
  )

  // ─── Helpers ──────────────────────────────────────────────────────────────

  function fencerIndex(id: string): number {
    return fencers.value.findIndex(f => f.id === id)
  }

  function cleanScore(): number {
    return Math.floor(pointsPerBout.value / 2)
  }

  /**
   * Returns the canonical Match for a pair of fencer IDs, plus view-specific
   * helpers (scoreForA, scoreForB, aIsWinner) from A's perspective.
   */
  function getMatch(idA: string, idB: string): {
    match: Match
    scoreForA: number
    scoreForB: number
    aIsWinner: boolean | null
  } | null {
    const idxA = fencerIndex(idA)
    const idxB = fencerIndex(idB)
    if (idxA === -1 || idxB === -1) return null

    const [canonA, canonB] = idxA < idxB ? [idA, idB] : [idB, idA]
    const match = matches.value.find(
      m => m.fencerAId === canonA && m.fencerBId === canonB,
    )
    if (!match) return null

    const flipped = idA !== canonA
    return {
      match,
      scoreForA: flipped ? match.scoreB : match.scoreA,
      scoreForB: flipped ? match.scoreA : match.scoreB,
      aIsWinner: match.winnerId === null ? null : match.winnerId === idA,
    }
  }

  // ─── Computed Stats ───────────────────────────────────────────────────────

  const fencerStats = computed((): Map<string, FencerStats> => {
    const map = new Map<string, FencerStats>()

    for (const fencer of fencers.value) {
      let wins = 0
      let completed = 0
      let scored = 0
      let conceded = 0

      for (const other of fencers.value) {
        if (other.id === fencer.id) continue
        const info = getMatch(fencer.id, other.id)
        if (!info || info.match.winnerId === null) continue
        completed++
        scored += info.scoreForA
        conceded += info.scoreForB
        if (info.aIsWinner) wins++
      }

      map.set(fencer.id, {
        index1: completed > 0 ? wins / completed : 0,
        index2: scored - conceded,
        givenHits: scored,
        placement: 0, // filled in below
      })
    }

    // Determine placements
    const sorted = [...fencers.value].sort((a, b) => {
      const sa = map.get(a.id)!
      const sb = map.get(b.id)!
      if (sb.index1 !== sa.index1) return sb.index1 - sa.index1
      if (sb.index2 !== sa.index2) return sb.index2 - sa.index2
      return sb.givenHits - sa.givenHits
    })

    sorted.forEach((f, idx) => {
      map.get(f.id)!.placement = idx + 1
    })

    return map
  })

  const hasCompletedMatches = computed(() =>
    matches.value.some(m => m.winnerId !== null),
  )

  const rankedFencers = computed(() =>
    [...fencers.value].sort((a, b) => {
      const sa = fencerStats.value.get(a.id)!
      const sb = fencerStats.value.get(b.id)!
      if (sb.index1 !== sa.index1) return sb.index1 - sa.index1
      if (sb.index2 !== sa.index2) return sb.index2 - sa.index2
      return sb.givenHits - sa.givenHits
    }),
  )

  // ─── Actions ──────────────────────────────────────────────────────────────

  function addFencer(name: string): void {
    const trimmed = name.trim()
    if (!trimmed || trimmed.length > 30) return
    if (fencers.value.some(f => f.name.toLowerCase() === trimmed.toLowerCase())) return

    const newFencer: Fencer = { id: crypto.randomUUID(), name: trimmed }
    const half = cleanScore()

    // Create clean matches against every existing fencer.
    // The new fencer always gets the highest index, so existing fencer is always canonA.
    const newMatches: Match[] = fencers.value.map(existing => ({
      fencerAId: existing.id,
      fencerBId: newFencer.id,
      scoreA: half,
      scoreB: half,
      winnerId: null,
    }))

    fencers.value.push(newFencer)
    matches.value.push(...newMatches)
  }

  function renameFencer(id: string, newName: string): 'ok' | 'invalid' | 'duplicate' {
    const trimmed = newName.trim()
    if (!trimmed || trimmed.length > 30) return 'invalid'
    const duplicate = fencers.value.find(
      f => f.id !== id && f.name.toLowerCase() === trimmed.toLowerCase(),
    )
    if (duplicate) return 'duplicate'

    const fencer = fencers.value.find(f => f.id === id)
    if (fencer) fencer.name = trimmed
    return 'ok'
  }

  function deleteFencer(id: string): void {
    fencers.value = fencers.value.filter(f => f.id !== id)
    matches.value = matches.value.filter(
      m => m.fencerAId !== id && m.fencerBId !== id,
    )
    if (lastCompletedPair.value?.[0] === id || lastCompletedPair.value?.[1] === id) {
      lastCompletedPair.value = null
    }
  }

  function saveMatch(
    idA: string,
    idB: string,
    scoreA: number,
    scoreB: number,
    winnerId: string,
  ): void {
    const idxA = fencerIndex(idA)
    const idxB = fencerIndex(idB)
    if (idxA === -1 || idxB === -1) return

    const [canonA, canonB] = idxA < idxB ? [idA, idB] : [idB, idA]
    const flipped = idA !== canonA

    const match = matches.value.find(
      m => m.fencerAId === canonA && m.fencerBId === canonB,
    )
    if (!match) return

    match.scoreA = flipped ? scoreB : scoreA
    match.scoreB = flipped ? scoreA : scoreB
    match.winnerId = winnerId
    lastCompletedPair.value = [idA, idB]
  }

  function resetMatch(idA: string, idB: string): void {
    const idxA = fencerIndex(idA)
    const idxB = fencerIndex(idB)
    if (idxA === -1 || idxB === -1) return

    const [canonA, canonB] = idxA < idxB ? [idA, idB] : [idB, idA]
    const match = matches.value.find(
      m => m.fencerAId === canonA && m.fencerBId === canonB,
    )
    if (!match) return

    const half = cleanScore()
    match.scoreA = half
    match.scoreB = half
    match.winnerId = null
  }

  function clearAllMatches(): void {
    const half = cleanScore()
    for (const match of matches.value) {
      match.scoreA = half
      match.scoreB = half
      match.winnerId = null
    }
    lastCompletedPair.value = null
  }

  function setPointsPerBout(points: number): void {
    if (points < 1 || hasCompletedMatches.value) return
    pointsPerBout.value = points
    // Reset all clean-state scores to new half value
    const half = Math.floor(points / 2)
    for (const match of matches.value) {
      if (match.winnerId === null) {
        match.scoreA = half
        match.scoreB = half
      }
    }
  }

  // ─── Name validation helpers ──────────────────────────────────────────────

  function validateName(name: string, excludeId?: string): 'ok' | 'invalid' | 'duplicate' {
    const trimmed = name.trim()
    if (!trimmed || trimmed.length > 30) return 'invalid'
    const dup = fencers.value.find(
      f => f.id !== excludeId && f.name.toLowerCase() === trimmed.toLowerCase(),
    )
    return dup ? 'duplicate' : 'ok'
  }

  return {
    fencers,
    matches,
    pointsPerBout,
    lastCompletedPair,
    fencerStats,
    hasCompletedMatches,
    rankedFencers,
    getMatch,
    addFencer,
    renameFencer,
    deleteFencer,
    saveMatch,
    resetMatch,
    clearAllMatches,
    setPointsPerBout,
    validateName,
  }
})
