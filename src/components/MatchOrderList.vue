<template>
  <section class="match-order" v-if="store.fencers.length >= 2">
    <button class="mo-header" @click="isCollapsed = !isCollapsed" :aria-expanded="!isCollapsed">
      <h2 class="mo-title">{{ allMatchesDone ? 'Rangliste' : 'Reihenfolge' }}</h2>
      <svg
        class="mo-chevron"
        :class="{ 'mo-chevron--collapsed': isCollapsed }"
        xmlns="http://www.w3.org/2000/svg"
        width="16" height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      ><polyline points="18 15 12 9 6 15"/></svg>
    </button>

    <div v-if="!isCollapsed" class="mo-scroll">
      <!-- ── Rankings (all matches done) ── -->
      <ol v-if="allMatchesDone" class="mo-list">
        <li
          v-for="(fencer, idx) in store.rankedFencers"
          :key="fencer.id"
          class="mo-item mo-item--rank"
        >
          <span class="mo-medal">{{ idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}.` }}</span>
          <span class="mo-rank-name">{{ fencer.name }}</span>
          <span class="mo-rank-stats">
            <span>{{ rankIndex1(fencer.id) }}</span>
            <span class="mo-rank-sep">/</span>
            <span>{{ rankIndex2(fencer.id) }}</span>
          </span>
        </li>
      </ol>

      <!-- ── Match order ── -->
      <ol v-else class="mo-list">
        <li
          v-for="(item, idx) in displayList"
          :key="idx"
          class="mo-item"
          :class="{
            'mo-item--done': item.done,
            'mo-item--next': !item.done && idx === nextPendingIdx,
            'mo-item--clickable': !item.done,
          }"
          @click="!item.done ? onItemClick(item.pair) : undefined"
        >
          <span class="mo-num">{{ idx + 1 }}.</span>
          <span class="mo-pair">
            <span class="mo-fencer">{{ item.pair[0] }}</span>
            <span class="mo-vs">vs.</span>
            <span class="mo-fencer">{{ item.pair[1] }}</span>
          </span>
          <svg v-if="item.done" class="mo-check" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </li>
      </ol>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useTournamentStore } from '../stores/tournament'
import { getMatchOrder, getOptimalRemainingOrder } from '../utils/scheduling'

const emit = defineEmits<{
  matchClick: [fencerAId: string, fencerBId: string]
}>()

const store = useTournamentStore()
const isCollapsed = ref(false)

const allMatchesDone = computed(() =>
  store.fencers.length >= 2 &&
  store.matches.length > 0 &&
  store.matches.every(m => m.winnerId !== null),
)

// Auto-expand whenever the view switches between match order and rankings
watch(allMatchesDone, () => {
  isCollapsed.value = false
})

function rankIndex1(id: string): string {
  const s = store.fencerStats.get(id)
  return s ? s.index1.toFixed(2) : '–'
}

function rankIndex2(id: string): string {
  const s = store.fencerStats.get(id)
  if (!s) return '–'
  return s.index2 >= 0 ? `+${s.index2}` : `${s.index2}`
}

function canonKey(a: string, b: string): string {
  return a < b ? `${a}\0${b}` : `${b}\0${a}`
}

const names = computed(() => store.fencers.map(f => f.name))

const completedSet = computed((): Set<string> => {
  const set = new Set<string>()
  for (const match of store.matches) {
    if (match.winnerId !== null) {
      const nameA = store.fencers.find(f => f.id === match.fencerAId)?.name
      const nameB = store.fencers.find(f => f.id === match.fencerBId)?.name
      if (nameA && nameB) set.add(canonKey(nameA, nameB))
    }
  }
  return set
})

const lastCompletedPairNames = computed((): [string, string] | null => {
  const pair = store.lastCompletedPair
  if (!pair) return null
  const nameA = store.fencers.find(f => f.id === pair[0])?.name
  const nameB = store.fencers.find(f => f.id === pair[1])?.name
  return nameA && nameB ? [nameA, nameB] : null
})

const displayList = computed((): { pair: [string, string]; done: boolean }[] => {
  const n = names.value.length
  if (n < 2) return []

  const full = getMatchOrder(names.value)

  if (completedSet.value.size === 0) {
    return full.map(pair => ({ pair, done: false }))
  }

  const completedItems = full
    .filter(([a, b]) => completedSet.value.has(canonKey(a, b)))
    .map((pair): { pair: [string, string]; done: boolean } => ({ pair, done: true }))

  const pendingPairs = getOptimalRemainingOrder(
    names.value,
    completedSet.value,
    lastCompletedPairNames.value,
  )
  const pendingItems = pendingPairs.map((pair): { pair: [string, string]; done: boolean } => ({ pair, done: false }))

  return [...completedItems, ...pendingItems]
})

const nextPendingIdx = computed(() =>
  displayList.value.findIndex(item => !item.done),
)

function onItemClick(pair: [string, string]): void {
  const fencerA = store.fencers.find(f => f.name === pair[0])
  const fencerB = store.fencers.find(f => f.name === pair[1])
  if (fencerA && fencerB) {
    emit('matchClick', fencerA.id, fencerB.id)
  }
}
</script>

<style scoped>
.match-order {
  background: var(--color-bg);
  padding-bottom: 16px;
}

.mo-header {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px 10px;
  cursor: pointer;
  user-select: none;
  gap: 8px;
}

.mo-header:active {
  opacity: 0.7;
}

.mo-title {
  font-size: 0.85rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--color-text-secondary);
  margin: 0;
}

.mo-chevron {
  color: var(--color-text-secondary);
  flex-shrink: 0;
  transition: transform 0.2s ease;
}

.mo-chevron--collapsed {
  transform: rotate(180deg);
}

.mo-scroll {
  max-height: calc(100dvh / 4);
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  padding: 0 16px 4px;
}

.mo-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.mo-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: var(--color-cell-bg);
  border-radius: var(--border-radius-sm);
  border: 1px solid var(--color-cell-border);
  font-size: 0.9rem;
  transition: opacity 0.2s;
}

.mo-item--done {
  opacity: 0.45;
}

.mo-item--next {
  border-color: var(--color-btn-primary);
  background: rgba(255, 255, 0, 0.15);
  font-weight: 600;
}

.mo-item--clickable {
  cursor: pointer;
}

.mo-item--clickable:active {
  background: rgba(255, 255, 0, 0.22);
}

.mo-num {
  color: var(--color-text-secondary);
  min-width: 24px;
  font-size: 0.8rem;
}

.mo-pair {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 6px;
}

.mo-fencer {
  font-weight: 600;
}

.mo-vs {
  color: var(--color-text-secondary);
  font-size: 0.8rem;
}

.mo-check {
  color: #34c759;
  flex-shrink: 0;
}

/* ─── Rankings ─────────────────────────────────────────────────────────────── */
.mo-item--rank {
  gap: 10px;
}

.mo-medal {
  font-size: 1.1rem;
  min-width: 28px;
  text-align: center;
}

.mo-rank-name {
  flex: 1;
  font-weight: 600;
}

.mo-rank-stats {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.8rem;
  color: var(--color-text-secondary);
}

.mo-rank-sep {
  opacity: 0.5;
}
</style>


