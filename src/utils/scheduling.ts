/**
 * Pre-computed optimal match orders for n = 2–10 fencers.
 * Each entry is a list of [a, b] pairs (1-indexed fencer numbers).
 * Orders minimise consecutive-match fencer overlap (collision minimisation).
 */
const PRECOMPUTED: Record<number, [number, number][]> = {
  2: [[1, 2]],
  3: [
    [1, 2],
    [1, 3],
    [2, 3],
  ],
  4: [
    [1, 2],
    [3, 4],
    [1, 3],
    [2, 4],
    [1, 4],
    [2, 3],
  ],
  5: [
    [1, 2],
    [3, 4],
    [1, 5],
    [2, 3],
    [4, 5],
    [1, 3],
    [2, 5],
    [3, 5],
    [1, 4],
    [2, 4],
  ],
  6: [
    [1, 2],
    [3, 4],
    [5, 6],
    [1, 3],
    [2, 5],
    [4, 6],
    [1, 4],
    [2, 6],
    [3, 5],
    [1, 5],
    [2, 4],
    [3, 6],
    [1, 6],
    [2, 3],
    [4, 5],
  ],
  7: [
    [1, 2],
    [3, 5],
    [4, 7],
    [2, 6],
    [1, 3],
    [5, 7],
    [2, 4],
    [3, 6],
    [1, 5],
    [4, 6],
    [2, 7],
    [3, 4],
    [1, 6],
    [5, 6],
    [2, 3],
    [4, 5],
    [1, 7],
    [6, 7],
    [1, 4],
    [2, 5],
    [3, 7],
  ],
  8: [
    [1, 2],
    [3, 4],
    [5, 6],
    [7, 8],
    [1, 3],
    [2, 4],
    [5, 7],
    [6, 8],
    [1, 4],
    [2, 3],
    [5, 8],
    [6, 7],
    [1, 5],
    [2, 6],
    [3, 7],
    [4, 8],
    [1, 6],
    [2, 5],
    [3, 8],
    [4, 7],
    [1, 7],
    [2, 8],
    [3, 5],
    [4, 6],
    [1, 8],
    [2, 7],
    [3, 6],
    [4, 5],
  ],
  9: [
    [1, 2],
    [3, 6],
    [4, 8],
    [5, 9],
    [1, 7],
    [2, 4],
    [3, 5],
    [7, 9],
    [1, 8],
    [2, 6],
    [4, 9],
    [3, 7],
    [1, 5],
    [6, 8],
    [2, 9],
    [4, 7],
    [1, 6],
    [5, 8],
    [3, 9],
    [2, 7],
    [4, 6],
    [1, 4],
    [7, 8],
    [2, 5],
    [3, 8],
    [6, 9],
    [1, 9],
    [5, 7],
    [2, 3],
    [4, 5],
    [6, 7],
    [8, 9],
    [1, 3],
    [2, 8],
    [5, 6],
    [3, 4],
  ],
  10: [
    [1, 10], [2, 9], [3, 8], [4, 7], [5, 6],
    [9, 10], [1, 8], [2, 7], [3, 6], [4, 5],
    [8, 10], [7, 9], [1, 6], [2, 5], [3, 4],
    [7, 10], [6, 8], [5, 9], [1, 4], [2, 3],
    [6, 10], [5, 7], [4, 8], [3, 9], [1, 2],
    [5, 10], [4, 6], [3, 7], [2, 8], [1, 9],
    [4, 10], [3, 5], [2, 6], [1, 7], [8, 9],
    [3, 10], [2, 4], [1, 5], [6, 9], [7, 8],
    [2, 10], [1, 3], [4, 9], [5, 8], [6, 7],
  ],
}

/**
 * Heuristic scheduler for n > 10.
 * Minimises collisions (same fencer in two consecutive bouts) by tracking
 * per-fencer usage count and distance (bouts since last appearance).
 */
function heuristicOrder(n: number): [number, number][] {
  const pairs: [number, number][] = []
  for (let i = 1; i <= n; i++) {
    for (let j = i + 1; j <= n; j++) {
      pairs.push([i, j])
    }
  }

  const usage = new Array<number>(n + 1).fill(0)
  const lastSeen = new Array<number>(n + 1).fill(-999)
  const result: [number, number][] = []
  const remaining = new Set(pairs.map((_, idx) => idx))

  while (remaining.size > 0) {
    let bestIdx = -1
    let bestScore = Infinity
    const prevPair = result[result.length - 1]

    for (const idx of remaining) {
      const [a, b] = pairs[idx]
      const collision = prevPair && (prevPair[0] === a || prevPair[0] === b || prevPair[1] === a || prevPair[1] === b) ? 1000 : 0
      const score =
        collision +
        usage[a] +
        usage[b] -
        (result.length - lastSeen[a]) -
        (result.length - lastSeen[b])

      if (score < bestScore) {
        bestScore = score
        bestIdx = idx
      }
    }

    const [a, b] = pairs[bestIdx]
    result.push([a, b])
    remaining.delete(bestIdx)
    usage[a]++
    usage[b]++
    lastSeen[a] = result.length
    lastSeen[b] = result.length
  }

  return result
}

/**
 * Returns the recommended match order for the given fencer names.
 * Each entry is [fencerNameA, fencerNameB].
 */
export function getMatchOrder(fencerNames: string[]): [string, string][] {
  const n = fencerNames.length
  if (n < 2) return []

  const order: [number, number][] = PRECOMPUTED[n] ?? heuristicOrder(n)

  // Filter to valid 1-indexed pairs and map to names
  return order
    .filter(([a, b]) => a >= 1 && b >= 1 && a <= n && b <= n)
    .map(([a, b]) => [fencerNames[a - 1], fencerNames[b - 1]])
}

/** Canonical key for a pair of names (order-independent). */
function canonKey(a: string, b: string): string {
  return a < b ? `${a}\0${b}` : `${b}\0${a}`
}

/**
 * Returns the recommended order for the REMAINING (not-yet-completed) matches,
 * using a greedy collision-minimisation heuristic.
 * `completedSet` must contain canonical keys (via canonKey) of completed matches.
 * `lastPlayedPair` is the most recently entered pair (avoids immediate repeat).
 */
export function getOptimalRemainingOrder(
  fencerNames: string[],
  completedSet: Set<string>,
  lastPlayedPair: [string, string] | null,
): [string, string][] {
  const n = fencerNames.length
  if (n < 2) return []

  // Collect all pending pairs
  const pending: [string, string][] = []
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (!completedSet.has(canonKey(fencerNames[i], fencerNames[j]))) {
        pending.push([fencerNames[i], fencerNames[j]])
      }
    }
  }

  if (pending.length === 0) return []

  // Greedy heuristic: minimise consecutive fencer appearances
  const usageCount = new Map<string, number>(fencerNames.map(name => [name, 0]))
  const lastSeenAt = new Map<string, number>(fencerNames.map(name => [name, -999]))
  const result: [string, string][] = []
  const remaining = new Set<number>(pending.map((_, idx) => idx))
  let prevPair: [string, string] | null = lastPlayedPair

  while (remaining.size > 0) {
    let bestIdx = -1
    let bestScore = Infinity
    const step = result.length

    for (const idx of remaining) {
      const [a, b] = pending[idx]
      const collision =
        prevPair &&
        (prevPair[0] === a || prevPair[0] === b || prevPair[1] === a || prevPair[1] === b)
          ? 1000
          : 0
      const score =
        collision +
        (usageCount.get(a) ?? 0) +
        (usageCount.get(b) ?? 0) -
        (step + 1 - (lastSeenAt.get(a) ?? -999)) -
        (step + 1 - (lastSeenAt.get(b) ?? -999))

      if (score < bestScore) {
        bestScore = score
        bestIdx = idx
      }
    }

    const [a, b] = pending[bestIdx]
    result.push([a, b])
    remaining.delete(bestIdx)
    prevPair = [a, b]
    usageCount.set(a, (usageCount.get(a) ?? 0) + 1)
    usageCount.set(b, (usageCount.get(b) ?? 0) + 1)
    lastSeenAt.set(a, result.length)
    lastSeenAt.set(b, result.length)
  }

  return result
}
