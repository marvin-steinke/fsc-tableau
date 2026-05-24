<template>
  <BaseModal :show="props.show" @close="emit('close')">
    <template #header>
      <div class="header-inner">
        <span class="modal-title">Gefecht eintragen</span>
        <!-- Dustbin: only visible when match was previously completed -->
        <button
          v-if="wasCompleted"
          class="icon-btn icon-btn--danger"
          @click="emit('requestDeleteMatch')"
          aria-label="Gefecht entfernen"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
            <path d="M10 11v6M14 11v6"/>
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
          </svg>
        </button>
      </div>
    </template>

    <div class="match-entry">
      <!-- Fencer A -->
      <div class="fencer-row">
        <div class="fencer-label">{{ fencerAName }}</div>
        <NumberPicker
          :value="scoreA"
          :min="0"
          :max="store.pointsPerBout"
          :prefix="prefixA"
          :toggleable="scoresEqual"
          @increment="scoreA = Math.min(store.pointsPerBout, scoreA + 1)"
          @decrement="scoreA = Math.max(0, scoreA - 1)"
          @toggle="toggleWinner('A')"
        />
      </div>

      <!-- Fencer B -->
      <div class="fencer-row">
        <div class="fencer-label">{{ fencerBName }}</div>
        <NumberPicker
          :value="scoreB"
          :min="0"
          :max="store.pointsPerBout"
          :prefix="prefixB"
          :toggleable="scoresEqual"
          @increment="scoreB = Math.min(store.pointsPerBout, scoreB + 1)"
          @decrement="scoreB = Math.max(0, scoreB - 1)"
          @toggle="toggleWinner('B')"
        />
      </div>
    </div>

    <template #actions>
      <button class="btn btn--secondary" @click="emit('close')">Abbrechen</button>
      <button class="btn btn--primary" :disabled="effectiveWinner === null" @click="submit">OK</button>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import BaseModal from './BaseModal.vue'
import NumberPicker from '../NumberPicker.vue'
import { useTournamentStore } from '../../stores/tournament'

const props = defineProps<{
  show: boolean
  fencerAId: string | null
  fencerBId: string | null
}>()

const emit = defineEmits<{
  close: []
  requestDeleteMatch: []
}>()

const store = useTournamentStore()

const scoreA = ref(0)
const scoreB = ref(0)
/** When scores equal, tracks who has the V prefix. null = not set yet */
const manualWinner = ref<'A' | 'B' | null>(null)
const wasCompleted = ref(false)

const fencerAName = computed(() =>
  props.fencerAId ? store.fencers.find(f => f.id === props.fencerAId)?.name ?? '' : '',
)
const fencerBName = computed(() =>
  props.fencerBId ? store.fencers.find(f => f.id === props.fencerBId)?.name ?? '' : '',
)

const scoresEqual = computed(() => scoreA.value === scoreB.value)

const effectiveWinner = computed<'A' | 'B' | null>(() => {
  if (scoreA.value > scoreB.value) return 'A'
  if (scoreB.value > scoreA.value) return 'B'
  return manualWinner.value
})

const prefixA = computed((): 'V' | 'D' | '' => {
  const w = effectiveWinner.value
  if (w === null) return ''
  return w === 'A' ? 'V' : 'D'
})

const prefixB = computed((): 'V' | 'D' | '' => {
  const w = effectiveWinner.value
  if (w === null) return ''
  return w === 'B' ? 'V' : 'D'
})

function toggleWinner(side: 'A' | 'B'): void {
  if (!scoresEqual.value) return
  manualWinner.value = manualWinner.value === side ? (side === 'A' ? 'B' : 'A') : side
}

// Reset when scores diverge; restore V/D when they become equal again
watch(scoresEqual, (equal) => {
  if (!equal) {
    manualWinner.value = null
  } else {
    manualWinner.value = 'A'
  }
})

watch(
  () => [props.show, props.fencerAId, props.fencerBId],
  () => {
    if (!props.show || !props.fencerAId || !props.fencerBId) return
    const info = store.getMatch(props.fencerAId, props.fencerBId)
    if (info) {
      scoreA.value = info.scoreForA
      scoreB.value = info.scoreForB
      wasCompleted.value = info.match.winnerId !== null

      if (info.aIsWinner !== null && info.match.winnerId !== null) {
        if (info.scoreForA === info.scoreForB) {
          manualWinner.value = info.aIsWinner ? 'A' : 'B'
        } else {
          manualWinner.value = null
        }
      } else {
        manualWinner.value = 'A'
      }
    }
  },
  { immediate: true },
)

function submit(): void {
  if (!props.fencerAId || !props.fencerBId) return
  const winner = effectiveWinner.value
  if (winner === null) return

  const winnerId = winner === 'A' ? props.fencerAId : props.fencerBId
  store.saveMatch(props.fencerAId, props.fencerBId, scoreA.value, scoreB.value, winnerId)
  emit('close')
}
</script>

<style scoped>
.header-inner {
  display: flex;
  align-items: center;
  width: 100%;
  gap: 8px;
}

.modal-title {
  flex: 1;
  font-weight: 600;
  font-size: 1rem;
}

.icon-btn {
  width: var(--touch-target);
  height: var(--touch-target);
  min-width: var(--touch-target);
  border-radius: var(--border-radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-btn--danger {
  color: var(--color-btn-danger);
}

.icon-btn--danger:active {
  background: rgba(255, 59, 48, 0.1);
}

.match-entry {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.fencer-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.fencer-label {
  font-size: 1rem;
  font-weight: 500;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.btn {
  flex: 1;
  height: var(--touch-target);
  border-radius: var(--border-radius-sm);
  font-size: 1rem;
  font-weight: 600;
  transition: opacity 0.1s;
}

.btn--primary {
  background: var(--color-btn-primary);
  color: var(--color-btn-primary-text);
}

.btn--primary:active:not(:disabled) {
  opacity: 0.8;
}

.btn--primary:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.btn--secondary {
  background: var(--color-btn-secondary);
  color: var(--color-btn-secondary-text);
}

.btn--secondary:active {
  opacity: 0.7;
}
</style>
