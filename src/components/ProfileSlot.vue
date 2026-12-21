<script>
// Espaço reservado no perfil para um bloco que pertence à tarefa de outro membro da equipa.
// Quem pegar na tarefa substitui o <ProfileSlot> pelo seu componente em ProfileView.vue.
export default {
  name: 'ProfileSlot',
  props: {
    title: { type: String, required: true },
    owner: { type: String, required: true },
    task: { type: String, required: true },
    tone: { type: String, default: 'light' }, // light | mint | dark (cor do bloco no Figma)
  },
}
</script>

<template>
  <section class="slot" :class="tone">
    <p class="title">{{ title }}</p>
    <p class="note">Coming soon · {{ owner }} — “{{ task }}”</p>
    <p v-if="$slots.default" class="hint"><slot /></p>
  </section>
</template>

<style scoped>
.slot {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 24px;
  border: 1.5px dashed var(--color-border-default);
  border-radius: var(--radius-lg);
  background: var(--color-bg-page);
}

.slot.mint {
  background: var(--color-bg-surface-mint);
}

.slot.dark {
  border-color: rgba(255, 255, 255, 0.2);
  background: var(--color-bg-inverse);
}

.title {
  font-weight: 700;
  font-size: 18px;
  color: var(--color-text-primary);
}

.note,
.hint {
  font-size: 12px;
  color: var(--color-text-secondary);
}

.dark .title {
  color: var(--color-text-on-inverse);
}

.dark .note,
.dark .hint {
  color: #d6e0da;
}

.hint :deep(code) {
  padding: 1px 4px;
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.06);
  font-size: 11px;
}
</style>
