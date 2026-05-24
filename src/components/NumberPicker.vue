<template>
  <div class="number-picker" :class="{ 'number-picker--disabled': props.disabled }">
    <button
      class="picker-btn picker-btn--dec"
      :disabled="props.disabled || props.value <= props.min"
      @click="emit('decrement')"
      aria-label="Verringern"
    >−</button>

    <button
      class="picker-display"
      :class="{ 'picker-display--toggle': props.toggleable }"
      @click="props.toggleable ? emit('toggle') : undefined"
      :aria-label="props.toggleable ? 'Sieger wechseln' : undefined"
      :tabindex="props.toggleable ? 0 : -1"
    >
      <span v-if="props.prefix" class="picker-prefix">{{ props.prefix }}</span>
      <span class="picker-value">{{ props.value }}</span>
    </button>

    <button
      class="picker-btn picker-btn--inc"
      :disabled="props.disabled || props.value >= props.max"
      @click="emit('increment')"
      aria-label="Erhöhen"
    >+</button>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  value: number
  min: number
  max: number
  prefix?: 'V' | 'D' | ''
  toggleable?: boolean
  disabled?: boolean
}>(), {
  prefix: '',
  toggleable: false,
  disabled: false,
})

const emit = defineEmits<{
  increment: []
  decrement: []
  toggle: []
}>()
</script>

<style scoped>
.number-picker {
  display: flex;
  align-items: center;
  gap: 4px;
}

.picker-btn {
  width: var(--touch-target);
  height: var(--touch-target);
  min-width: var(--touch-target);
  border-radius: var(--border-radius-sm);
  background: var(--color-btn-secondary);
  color: var(--color-btn-secondary-text);
  font-size: 1.4rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.1s;
  user-select: none;
}

.picker-btn:active:not(:disabled) {
  background: #c7c7cc;
}

.picker-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.number-picker--disabled {
  opacity: 0.4;
  pointer-events: none;
}

.picker-display {
  min-width: 64px;
  height: var(--touch-target);
  padding: 0 12px;
  border-radius: var(--border-radius-sm);
  background: var(--color-cell-bg);
  border: 1.5px solid var(--color-cell-border);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  font-weight: 600;
  gap: 2px;
  user-select: none;
}

.picker-display--toggle {
  cursor: pointer;
}

.picker-display--toggle:active {
  background: var(--color-cell-active);
}

.picker-prefix {
  color: var(--color-prefix, #5c5c00);
  font-weight: 700;
}
</style>
