<template>
  <Teleport to="body">
    <div
      v-if="props.show"
      class="modal-backdrop"
      @click.self="emit('close')"
      role="dialog"
      aria-modal="true"
    >
      <div class="modal-sheet">
        <div v-if="$slots.header" class="modal-header">
          <slot name="header" />
        </div>

        <div class="modal-body">
          <slot />
        </div>

        <div v-if="$slots.actions" class="modal-actions">
          <slot name="actions" />
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { watch } from 'vue'

const props = defineProps<{
  show: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

// Lock body scroll while open
watch(
  () => props.show,
  (open) => {
    document.body.style.overflow = open ? 'hidden' : ''
  },
)
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: var(--color-modal-backdrop);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 0;
}

.modal-sheet {
  background: var(--color-modal-bg);
  border-radius: var(--border-radius) var(--border-radius) 0 0;
  box-shadow: var(--shadow-modal);
  width: 100%;
  max-width: 480px;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.modal-header {
  background: var(--color-modal-header);
  padding: 0 16px;
  min-height: var(--touch-target);
  display: flex;
  align-items: center;
  border-bottom: 1px solid var(--color-cell-border);
  flex-shrink: 0;
}

.modal-body {
  padding: 20px 16px;
  overflow-y: auto;
  flex: 1;
}

.modal-actions {
  padding: 12px 16px 16px;
  display: flex;
  gap: 10px;
  border-top: 1px solid var(--color-cell-border);
  flex-shrink: 0;
}

.modal-actions > :deep(button) {
  flex: 1;
  height: var(--touch-target);
  border-radius: var(--border-radius-sm);
  font-size: 1rem;
  font-weight: 600;
}
</style>
