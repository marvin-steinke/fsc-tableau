<template>
  <BaseModal :show="props.show" @close="emit('close')">
    <template #header>
      <span class="modal-title">Fechter löschen?</span>
    </template>

    <p class="body-text">
      <strong>{{ fencerName }}</strong> und alle zugehörigen Gefechte werden entfernt.
    </p>

    <template #actions>
      <button class="btn btn--secondary" @click="emit('close')">Abbrechen</button>
      <button class="btn btn--primary" @click="confirm">OK</button>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import BaseModal from './BaseModal.vue'
import { useTournamentStore } from '../../stores/tournament'

const props = defineProps<{
  show: boolean
  fencerId: string | null
}>()

const emit = defineEmits<{ close: []; deleted: [] }>()

const store = useTournamentStore()

const fencerName = computed(() =>
  props.fencerId ? store.fencers.find(f => f.id === props.fencerId)?.name ?? '' : '',
)

function confirm(): void {
  if (props.fencerId) store.deleteFencer(props.fencerId)
  emit('deleted')
  emit('close')
}
</script>

<style scoped>
.modal-title {
  font-weight: 600;
  font-size: 1rem;
}

.body-text {
  margin: 0;
  font-size: 0.95rem;
  color: var(--color-text-secondary);
  line-height: 1.5;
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
  background: var(--color-btn-danger);
  color: var(--color-btn-danger-text);
}

.btn--primary:active {
  opacity: 0.8;
}

.btn--secondary {
  background: var(--color-btn-secondary);
  color: var(--color-btn-secondary-text);
}

.btn--secondary:active {
  opacity: 0.7;
}
</style>
