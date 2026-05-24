<template>
  <header class="toolbar">
    <span class="toolbar-title">FSC Tableau</span>

    <div class="toolbar-actions">
      <!-- Add fencer -->
      <button
        class="toolbar-btn"
        :class="{ 'toolbar-btn--active': props.activeModal === 'addFencer' }"
        @click="emit('addFencer')"
        aria-label="Fechter hinzufügen"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
          <circle cx="12" cy="7" r="4"/>
          <line x1="19" y1="8" x2="19" y2="14"/>
          <line x1="22" y1="11" x2="16" y2="11"/>
        </svg>
      </button>

      <!-- Points config -->
      <button
        class="toolbar-btn"
        :class="{ 'toolbar-btn--active': props.activeModal === 'pointsConfig' }"
        @click="emit('pointsConfig')"
        aria-label="Treffer pro Gefecht konfigurieren"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="4" y1="9" x2="20" y2="9"/>
          <line x1="4" y1="15" x2="20" y2="15"/>
          <line x1="10" y1="3" x2="8" y2="21"/>
          <line x1="16" y1="3" x2="14" y2="21"/>
        </svg>
      </button>

      <!-- Clear matches -->
      <button
        class="toolbar-btn"
        :class="{ 'toolbar-btn--active': props.activeModal === 'clearMatches' }"
        @click="emit('clearMatches')"
        aria-label="Tableau leeren"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="1 4 1 10 7 10"/>
          <path d="M3.51 15a9 9 0 1 0 .49-3.51"/>
        </svg>
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
const props = defineProps<{
  activeModal?: 'addFencer' | 'pointsConfig' | 'clearMatches' | null
}>()

const emit = defineEmits<{
  addFencer: []
  pointsConfig: []
  clearMatches: []
}>()
</script>

<style scoped>
.toolbar {
  height: var(--toolbar-height);
  min-height: var(--toolbar-height);
  background: var(--color-toolbar);
  color: var(--color-toolbar-text);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px 0 16px;
  position: sticky;
  top: 0;
  z-index: 100;
  flex-shrink: 0;
}

.toolbar-title {
  font-size: 1.1rem;
  font-weight: 700;
  letter-spacing: 0.01em;
}

.toolbar-actions {
  display: flex;
  gap: 4px;
}

.toolbar-btn {
  width: var(--touch-target);
  height: var(--touch-target);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--border-radius-sm);
  color: var(--color-toolbar-text);
  transition: background 0.1s;
}

.toolbar-btn:active,
.toolbar-btn--active {
  color: #FFFF00;
  background: var(--color-toolbar-btn-active);
}
</style>
