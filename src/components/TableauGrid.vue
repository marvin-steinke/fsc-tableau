<template>
  <div class="tableau-wrapper">
    <div class="tableau-scroll">
      <table class="tableau-table" role="grid">
        <!-- Header row -->
        <thead>
          <tr>
            <th class="cell-nr cell-header sticky-nr" scope="col">Nr.</th>
            <th class="cell-name cell-header sticky-name" scope="col">Name</th>
            <th
              v-for="(fencer, idx) in store.fencers"
              :key="fencer.id"
              class="cell-col-header cell-header"
              scope="col"
            >
              {{ idx + 1 }}
            </th>
          </tr>
        </thead>

        <!-- Data rows -->
        <tbody>
          <tr v-for="(rowFencer, rowIdx) in store.fencers" :key="rowFencer.id">
            <!-- Row number -->
            <td class="cell-nr sticky-nr">{{ rowIdx + 1 }}</td>

            <!-- Fencer cell (name) -->
            <td class="sticky-name cell-name-td">
              <FencerCell
                :name="rowFencer.name"
                :isActive="activeFencerId === rowFencer.id"
                @click="emit('fencerClick', rowFencer.id)"
              />
            </td>

            <!-- Match cells -->
            <td
              v-for="(colFencer, colIdx) in store.fencers"
              :key="colFencer.id"
              class="cell-match-td"
            >
              <!-- Diagonal: black cell -->
              <MatchCell
                v-if="rowIdx === colIdx"
                :isBlack="true"
                :isActive="false"
              />

              <!-- Match cell -->
              <MatchCell
                v-else
                :isBlack="false"
                :isActive="isMatchActive(rowFencer.id, colFencer.id)"
                :displayText="matchDisplayText(rowFencer.id, colFencer.id)"
                :isWin="isMatchWin(rowFencer.id, colFencer.id)"
                :isLoss="isMatchLoss(rowFencer.id, colFencer.id)"
                @click="emit('matchClick', rowFencer.id, colFencer.id)"
              />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import FencerCell from './FencerCell.vue'
import MatchCell from './MatchCell.vue'
import { useTournamentStore } from '../stores/tournament'

const props = defineProps<{
  activeMatchKey: string | null
  activeFencerId: string | null
}>()

const emit = defineEmits<{
  fencerClick: [fencerId: string]
  matchClick: [fencerAId: string, fencerBId: string]
}>()

const store = useTournamentStore()

function matchKey(idA: string, idB: string): string {
  const idxA = store.fencers.findIndex(f => f.id === idA)
  const idxB = store.fencers.findIndex(f => f.id === idB)
  const [lo, hi] = idxA < idxB ? [idA, idB] : [idB, idA]
  return `${lo}:${hi}`
}

function isMatchActive(idA: string, idB: string): boolean {
  if (!props.activeMatchKey) return false
  return props.activeMatchKey === matchKey(idA, idB)
}

function matchDisplayText(rowId: string, colId: string): string | undefined {
  const info = store.getMatch(rowId, colId)
  if (!info || info.match.winnerId === null) return undefined
  const prefix = info.aIsWinner ? 'V' : ''
  return `${prefix}${info.scoreForA}`
}

function isMatchWin(rowId: string, colId: string): boolean {
  const info = store.getMatch(rowId, colId)
  return !!info && info.aIsWinner === true
}

function isMatchLoss(rowId: string, colId: string): boolean {
  const info = store.getMatch(rowId, colId)
  return !!info && info.aIsWinner === false
}
</script>

<style scoped>
.tableau-wrapper {
  flex: 1;
  overflow: hidden;
  position: relative;
}

.tableau-scroll {
  overflow: auto;
  height: 100%;
  -webkit-overflow-scrolling: touch;
}

.tableau-table {
  border-collapse: collapse;
  border-spacing: 0;
  /* Allow table to extend beyond viewport width */
  table-layout: fixed;
}

/* ─── Header cells ───────────────────────────────────────────────────────────── */
.cell-header {
  background: var(--color-cell-header);
  font-size: 0.8rem;
  font-weight: 700;
  text-align: center;
  padding: 0 4px;
  border-bottom: 1px solid var(--color-cell-border);
  border-right: 1px solid var(--color-cell-border);
  white-space: nowrap;
  height: var(--cell-size);
  position: sticky;
  top: 0;
  z-index: 3;
}

.cell-nr {
  width: 36px;
  min-width: 36px;
}

.cell-name {
  min-width: var(--cell-size-name);
  max-width: var(--cell-size-name);
  text-align: left;
  padding-left: 10px;
}

.cell-col-header {
  width: var(--cell-size);
  min-width: var(--cell-size);
}

/* ─── Sticky columns ─────────────────────────────────────────────────────────── */
.sticky-nr {
  position: sticky;
  left: 0;
  z-index: 2;
  background: var(--color-cell-header);
  border-right: 1px solid var(--color-cell-border);
}

thead .sticky-nr {
  z-index: 4;
}

.sticky-name {
  position: sticky;
  left: 36px;
  z-index: 2;
  background: var(--color-cell-fencer);
}

thead .sticky-name {
  z-index: 4;
}

/* ─── Data cells ─────────────────────────────────────────────────────────────── */
.cell-nr td,
td.cell-nr {
  width: 36px;
  min-width: 36px;
  text-align: center;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--color-text-secondary);
  background: var(--color-cell-header);
  border-bottom: 1px solid var(--color-cell-border);
  border-right: 1px solid var(--color-cell-border);
  padding: 0;
  height: var(--cell-size);
}

.cell-name-td {
  padding: 0;
  height: var(--cell-size);
}

.cell-match-td {
  padding: 0;
  height: var(--cell-size);
}
</style>
