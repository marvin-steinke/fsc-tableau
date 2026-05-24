<template>
  <BaseModal :show="props.show" @close="emit('close')">
    <template #header>
      <span class="modal-title">{{ props.message }}</span>
    </template>
    <template #actions>
      <button class="btn btn--secondary" @click="emit('close')">OK</button>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
import BaseModal from './BaseModal.vue'

const props = defineProps<{
  show: boolean
  message: string
}>()

const emit = defineEmits<{
  close: []
}>()
</script>

<style scoped>
.modal-title {
  font-weight: 600;
  font-size: 1rem;
  color: var(--color-error);
}

.btn {
  height: var(--touch-target);
  border-radius: var(--border-radius-sm);
  font-size: 1rem;
  font-weight: 600;
  padding: 0 20px;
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
