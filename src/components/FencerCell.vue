<template>
  <div
    class="fencer-cell"
    :class="{ 'fencer-cell--active': props.isActive }"
    @click="emit('click')"
    role="button"
    :aria-label="props.name"
  >
    <span class="fencer-name">{{ props.name }}</span>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  name: string
  isActive?: boolean
}>()

const emit = defineEmits<{
  click: []
}>()
</script>

<style scoped>
.fencer-cell {
  background: var(--color-cell-fencer);
  display: flex;
  align-items: center;
  padding: 0 10px;
  height: var(--cell-size);
  min-width: var(--cell-size-name);
  max-width: var(--cell-size-name);
  cursor: pointer;
  border-bottom: 1px solid var(--color-cell-border);
  border-right: 1px solid var(--color-cell-border);
  user-select: none;
  touch-action: manipulation;
  transition: background 0.1s;
}

.fencer-cell:active,
.fencer-cell--active {
  background: var(--color-cell-fencer-active);
}

.fencer-name {
  font-size: 0.85rem;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  width: 100%;
}
</style>
