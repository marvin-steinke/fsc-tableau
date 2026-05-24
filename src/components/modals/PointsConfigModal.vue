<template>
  <BaseModal :show="props.show" @close="emit('close')">
    <template #header>
      <span class="modal-title">Treffer/Gefecht</span>
    </template>

    <div class="picker-wrap">
      <NumberPicker
        :value="localPoints"
        :min="1"
        :max="15"
        :disabled="store.hasCompletedMatches"
        @increment="localPoints++"
        @decrement="localPoints = Math.max(1, localPoints - 1)"
      />
    </div>
    <p v-if="store.hasCompletedMatches" class="error-text">Treffer/Gefecht können nicht geändert werden, solange Gefechte eingetragen sind.</p>

    <template #actions>
      <button class="btn btn--secondary" @click="emit('close')">Abbrechen</button>
      <button class="btn btn--primary" :disabled="store.hasCompletedMatches" @click="submit">OK</button>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import BaseModal from './BaseModal.vue'
import NumberPicker from '../NumberPicker.vue'
import { useTournamentStore } from '../../stores/tournament'

const props = defineProps<{
  show: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const store = useTournamentStore()
const localPoints = ref(store.pointsPerBout)

watch(
  () => props.show,
  (open) => {
    if (open) localPoints.value = store.pointsPerBout
  },
)

function submit(): void {
  store.setPointsPerBout(localPoints.value)
  emit('close')
}
</script>

<style scoped>
.modal-title {
  font-weight: 600;
  font-size: 1rem;
}

.picker-wrap {
  display: flex;
  justify-content: center;
  padding: 8px 0;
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
