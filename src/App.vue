<template>
  <AppToolbar
    :active-modal="activeToolbarModal"
    @add-fencer="openModal({ type: 'addFencer' })"
    @points-config="handlePointsConfig"
    @clear-matches="openModal({ type: 'clearMatches' })"
  />

  <main class="main-content">
    <!-- Empty state -->
    <div v-if="store.fencers.length === 0" class="empty-state">
      <p class="empty-state__text">Noch keine Fechter eingetragen.</p>
      <button class="btn btn--primary empty-state__btn" @click="openModal({ type: 'addFencer' })">
        Fechter hinzufügen
      </button>
    </div>

    <!-- Tableau grid -->
    <TableauGrid
      v-else
      :active-match-key="activeMatchKey"
      :active-fencer-id="activeFencerId"
      @fencer-click="onFencerClick"
      @match-click="onMatchClick"
    />

    <!-- Match order list -->
    <MatchOrderList v-if="store.fencers.length >= 2" @match-click="onMatchClick" />
  </main>

  <!-- ─── Primary modals ──────────────────────────────────────────────────── -->

  <AddFencerModal
    :show="primary?.type === 'addFencer'"
    @close="closeModal"
  />

  <FencerModal
    :show="primary?.type === 'fencer'"
    :fencer-id="primary?.type === 'fencer' ? primary.fencerId : null"
    @close="closeModal"
    @request-delete="escalateToDeleteFencer"
  />

  <MatchEntryModal
    :show="primary?.type === 'matchEntry'"
    :fencer-a-id="primary?.type === 'matchEntry' ? primary.fencerAId : null"
    :fencer-b-id="primary?.type === 'matchEntry' ? primary.fencerBId : null"
    @close="closeMatchModal"
    @request-delete-match="escalateToDeleteMatch"
  />

  <PointsConfigModal
    :show="primary?.type === 'pointsConfig'"
    @close="closeModal"
  />

  <ClearMatchesModal
    :show="primary?.type === 'clearMatches'"
    @close="closeModal"
  />

  <DeleteMatchModal
    :show="primary?.type === 'deleteMatch'"
    :fencer-a-id="primary?.type === 'deleteMatch' ? primary.fencerAId : null"
    :fencer-b-id="primary?.type === 'deleteMatch' ? primary.fencerBId : null"
    @close="closeModal"
  />

  <DeleteFencerModal
    :show="primary?.type === 'deleteFencer'"
    :fencer-id="primary?.type === 'deleteFencer' ? primary.fencerId : null"
    @close="closeModal"
    @deleted="closeModal"
  />

  <!-- ─── Error overlay (on top of primary modal) ──────────────────────────── -->

  <ErrorModal
    :show="errorMessage !== null"
    :message="errorMessage ?? ''"
    @close="errorMessage = null"
  />
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { ModalState } from './types'
import { useTournamentStore } from './stores/tournament'

import AppToolbar from './components/AppToolbar.vue'
import TableauGrid from './components/TableauGrid.vue'
import MatchOrderList from './components/MatchOrderList.vue'
import AddFencerModal from './components/modals/AddFencerModal.vue'
import FencerModal from './components/modals/FencerModal.vue'
import MatchEntryModal from './components/modals/MatchEntryModal.vue'
import PointsConfigModal from './components/modals/PointsConfigModal.vue'
import ClearMatchesModal from './components/modals/ClearMatchesModal.vue'
import DeleteMatchModal from './components/modals/DeleteMatchModal.vue'
import DeleteFencerModal from './components/modals/DeleteFencerModal.vue'
import ErrorModal from './components/modals/ErrorModal.vue'

const store = useTournamentStore()

// ─── Modal state ───────────────────────────────────────────────────────────────
const primary = ref<ModalState | null>(null)
const errorMessage = ref<string | null>(null)

const activeToolbarModal = computed((): 'addFencer' | 'pointsConfig' | 'clearMatches' | null => {
  const t = primary.value?.type
  if (t === 'addFencer' || t === 'pointsConfig' || t === 'clearMatches') return t
  return null
})

// ─── Synchronized match/fencer highlight ──────────────────────────────────────
const activeMatchKey = ref<string | null>(null)
const activeFencerId = ref<string | null>(null)

function openModal(state: ModalState): void {
  primary.value = state
}

function closeModal(): void {
  primary.value = null
  activeMatchKey.value = null
  activeFencerId.value = null
}

function closeMatchModal(): void {
  closeModal()
}

// ─── Toolbar handlers ─────────────────────────────────────────────────────────

function handlePointsConfig(): void {
  openModal({ type: 'pointsConfig' })
}

// ─── Grid event handlers ──────────────────────────────────────────────────────

function onFencerClick(fencerId: string): void {
  activeFencerId.value = fencerId
  openModal({ type: 'fencer', fencerId })
}

function onMatchClick(fencerAId: string, fencerBId: string): void {
  // Set the active match key for symmetric highlight
  const idxA = store.fencers.findIndex(f => f.id === fencerAId)
  const idxB = store.fencers.findIndex(f => f.id === fencerBId)
  const [lo, hi] = idxA < idxB ? [fencerAId, fencerBId] : [fencerBId, fencerAId]
  activeMatchKey.value = `${lo}:${hi}`
  openModal({ type: 'matchEntry', fencerAId, fencerBId })
}

// ─── Delete escalation chains ─────────────────────────────────────────────────

/** Called from MatchEntryModal → open delete match confirmation */
function escalateToDeleteMatch(): void {
  if (primary.value?.type !== 'matchEntry') return
  const { fencerAId, fencerBId } = primary.value
  openModal({ type: 'deleteMatch', fencerAId, fencerBId })
}

/** Called from FencerModal → open delete fencer confirmation */
function escalateToDeleteFencer(): void {
  if (primary.value?.type !== 'fencer') return
  const { fencerId } = primary.value
  openModal({ type: 'deleteFencer', fencerId })
}
</script>

<style scoped>
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.empty-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  padding: 40px 24px;
}

.empty-state__text {
  font-size: 1rem;
  color: var(--color-text-secondary);
  text-align: center;
  margin: 0;
}

.btn {
  height: var(--touch-target);
  border-radius: var(--border-radius-sm);
  font-size: 1rem;
  font-weight: 600;
  padding: 0 24px;
  transition: opacity 0.1s;
}

.btn--primary {
  background: var(--color-btn-primary);
  color: var(--color-btn-primary-text);
}

.btn--primary:active {
  opacity: 0.8;
}
</style>
