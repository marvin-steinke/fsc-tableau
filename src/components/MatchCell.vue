<template>
  <div
    class="match-cell"
    :class="{
      'match-cell--black': props.isBlack,
      'match-cell--active': props.isActive,
      'match-cell--win': !props.isBlack && props.isWin,
      'match-cell--loss': !props.isBlack && props.isLoss,
    }"
    @click="!props.isBlack && emit('click')"
    :role="props.isBlack ? undefined : 'button'"
    :aria-label="props.isBlack ? undefined : cellAriaLabel"
  >
    <span v-if="!props.isBlack && props.displayText" class="match-text">
      {{ props.displayText }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  isBlack: boolean
  isActive: boolean
  displayText?: string
  isWin?: boolean
  isLoss?: boolean
}>()

const emit = defineEmits<{
  click: []
}>()

const cellAriaLabel = computed(() => props.displayText ?? 'Gefecht eintragen')
</script>

<style scoped>
.match-cell {
  width: var(--cell-size);
  min-width: var(--cell-size);
  height: var(--cell-size);
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid var(--color-cell-border);
  border-right: 1px solid var(--color-cell-border);
  background: var(--color-cell-bg);
  cursor: pointer;
  user-select: none;
  touch-action: manipulation;
  transition: background 0.1s;
}

.match-cell--black {
  background: var(--color-cell-black);
  cursor: default;
}

.match-cell--active {
  background: var(--color-cell-active);
}

.match-cell--win {
  background: var(--color-cell-win);
}

.match-cell--loss {
  background: var(--color-cell-loss);
}

.match-cell:not(.match-cell--black):active {
  background: var(--color-cell-active);
}

.match-text {
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1;
}
</style>
