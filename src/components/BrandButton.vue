<script>
// Figma: componente "Button" · Block — CTA lima largo de formulário, com seta à direita.
import AppIcon from './AppIcon.vue'
export default {
  name: 'BrandButton',
  components: { AppIcon },
  props: {
    type: { type: String, default: 'submit' },
    disabled: { type: Boolean, default: false },
    arrowCircle: { type: Boolean, default: false },
    showArrow: { type: Boolean, default: true },
  },
}
</script>

<template>
  <button :type="type" class="brand-button" :disabled="disabled">
    <span>
      <slot />
    </span>
    <span v-if="arrowCircle" class="brand-button__arrow-circle">
      <AppIcon name="arrow-right" :size="14" color="#fff" />
    </span>
    <AppIcon v-else-if="showArrow" name="arrow-right" :size="20" />
  </button>
</template>

<style scoped>
.brand-button {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 52px;
  padding: 0 var(--spacing-lg);
  border: 0;
  border-radius: var(--radius-full);
  background: var(--color-bg-brand);
  color: var(--color-text-on-brand);
  font-weight: 700;
  font-size: 14px;
  cursor: pointer;
  transition: filter 0.15s;
}

.brand-button:hover:not(:disabled) {
  filter: brightness(0.96);
}

.brand-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.brand-button__arrow-circle {
  display: grid;
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
  place-items: center;
  border-radius: 50%;
  background: #111827;
}
</style>
