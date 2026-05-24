<template>
  <BaseModal :show="props.show" @close="emit('close')">
    <template #header>
      <div class="header-inner">
        <!-- Fencer name — clicking switches to editable input -->
        <button
          v-if="!editing"
          class="name-btn"
          @click="startEditing"
          :title="fencer?.name"
        >
          {{ fencer?.name }}
        </button>
        <input
          v-else
          ref="nameInputRef"
          v-model="editName"
          type="text"
          maxlength="30"
          class="name-input"
          @keydown.enter="submitRename"
          @keydown.escape="editing = false"
          autocomplete="off"
          spellcheck="false"
        />

        <!-- Delete (dustbin) icon -->
        <button class="icon-btn icon-btn--danger" @click="emit('requestDelete')" aria-label="Fechter löschen">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
            <path d="M10 11v6M14 11v6"/>
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
          </svg>
        </button>
      </div>
    </template>

    <!-- Stats table -->
    <p v-if="renameError" class="error-text">{{ renameError }}</p>
    <table class="stats-table" v-if="stats">
      <tbody>
        <tr>
          <th>Index 1 (Siege/Gefechte)</th>
          <td>{{ stats.index1.toFixed(2) }}</td>
        </tr>
        <tr>
          <th>Index 2 (Trefferdiff.)</th>
          <td>{{ stats.index2 >= 0 ? '+' : '' }}{{ stats.index2 }}</td>
        </tr>
        <tr>
          <th>Platzierung</th>
          <td>{{ stats.placement }}</td>
        </tr>
      </tbody>
    </table>

    <template #actions>
      <button class="btn btn--secondary" @click="emit('close')">Schließen</button>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import BaseModal from './BaseModal.vue'
import { useTournamentStore } from '../../stores/tournament'

const props = defineProps<{
  show: boolean
  fencerId: string | null
}>()

const emit = defineEmits<{
  close: []
  requestDelete: []
}>()

const store = useTournamentStore()

const fencer = computed(() =>
  props.fencerId ? store.fencers.find(f => f.id === props.fencerId) : null,
)

const stats = computed(() =>
  props.fencerId ? store.fencerStats.get(props.fencerId) : null,
)

const editing = ref(false)
const editName = ref('')
const renameError = ref<string | null>(null)
const nameInputRef = ref<HTMLInputElement | null>(null)

watch(
  () => props.show,
  (open) => {
    if (!open) editing.value = false
  },
)

async function startEditing(): Promise<void> {
  renameError.value = null
  editName.value = fencer.value?.name ?? ''
  editing.value = true
  await nextTick()
  nameInputRef.value?.select()
}

function submitRename(): void {
  if (!props.fencerId) return
  const result = store.renameFencer(props.fencerId, editName.value)
  if (result !== 'ok') {
    renameError.value = result === 'duplicate' ? 'Dieser Name ist bereits vergeben.' : 'Name darf nicht leer sein.'
    return
  }
  editing.value = false
}
</script>

<style scoped>
.header-inner {
  display: flex;
  align-items: center;
  width: 100%;
  gap: 8px;
}

.name-btn {
  flex: 1;
  text-align: left;
  font-size: 1rem;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-height: var(--touch-target);
  display: flex;
  align-items: center;
  border-radius: var(--border-radius-sm);
  padding: 0 8px;
}

.name-btn:active {
  background: var(--color-cell-active);
}

.name-input {
  flex: 1;
  font-size: 1rem;
  font-weight: 600;
  height: 36px;
  padding: 4px 8px;
  border: 1.5px solid var(--color-btn-primary);
  border-radius: var(--border-radius-sm);
  background: var(--color-input-bg);
  outline: none;
}

.icon-btn {
  width: var(--touch-target);
  height: var(--touch-target);
  min-width: var(--touch-target);
  border-radius: var(--border-radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.1s;
}

.icon-btn--danger {
  color: var(--color-btn-danger);
}

.icon-btn--danger:active {
  background: rgba(255, 59, 48, 0.1);
}

.stats-table {
  width: 100%;
  border-collapse: collapse;
}

.stats-table th,
.stats-table td {
  padding: 12px 8px;
  text-align: left;
  border-bottom: 1px solid var(--color-cell-border);
  font-size: 0.95rem;
}

.stats-table th {
  color: var(--color-text-secondary);
  font-weight: 500;
  width: 70%;
}

.stats-table td {
  font-weight: 700;
  text-align: right;
}

.stats-table tr:last-child th,
.stats-table tr:last-child td {
  border-bottom: none;
}

.btn {
  flex: 1;
  height: var(--touch-target);
  border-radius: var(--border-radius-sm);
  font-size: 1rem;
  font-weight: 600;
  transition: opacity 0.1s;
}

.btn--secondary {
  background: var(--color-btn-secondary);
  color: var(--color-btn-secondary-text);
}

.btn--secondary:active {
  opacity: 0.7;
}
</style>
