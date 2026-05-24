<template>
  <BaseModal :show="props.show" @close="emit('close')">
    <template #header>
      <span class="modal-title">Fechter hinzufügen</span>
    </template>

    <div class="field">
      <input
        ref="inputRef"
        v-model="name"
        type="text"
        maxlength="30"
        placeholder="Name"
        @keydown.enter="submit"
        autocomplete="off"
        autocorrect="off"
        spellcheck="false"
      />
      <p v-if="errorText" class="error-text">{{ errorText }}</p>
    </div>

    <template #actions>
      <button class="btn btn--secondary" @click="emit('close')">Abbrechen</button>
      <button class="btn btn--primary" @click="submit">OK</button>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import BaseModal from './BaseModal.vue'
import { useTournamentStore } from '../../stores/tournament'

const props = defineProps<{
  show: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const store = useTournamentStore()
const name = ref('')
const errorText = ref<string | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)

watch(
  () => props.show,
  async (open) => {
    if (open) {
      name.value = ''
      errorText.value = null
      await nextTick()
      inputRef.value?.focus()
    }
  },
)

function submit(): void {
  const result = store.validateName(name.value)
  if (result !== 'ok') {
    errorText.value = result === 'duplicate' ? 'Dieser Name ist bereits vergeben.' : 'Name darf nicht leer sein.'
    return
  }
  store.addFencer(name.value)
  emit('close')
}
</script>

<style scoped>
.modal-title {
  font-weight: 600;
  font-size: 1rem;
}

.field {
  padding-bottom: 4px;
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
