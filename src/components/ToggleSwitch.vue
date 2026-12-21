<script>
// Figma: "Login / Manager access" — interruptor Manager=Off / Manager=On
export default {
  name: 'ToggleSwitch',
  props: {
    modelValue: { type: Boolean, default: false },
    label: { type: String, required: true },
  },
  emits: ['update:modelValue'],
  computed: {
    model: {
      get() {
        return this.modelValue
      },
      set(value) {
        this.$emit('update:modelValue', value)
      },
    },
  },
}
</script>

<template>
  <button
    type="button"
    role="switch"
    class="toggle"
    :aria-checked="model"
    @click="model = !model"
  >
    <span class="track" :class="{ on: model }"><span class="knob" /></span>
    <span class="text">{{ label }}</span>
  </button>
</template>

<style scoped>
.toggle {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 44px;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
}

.track {
  position: relative;
  width: 40px;
  height: 24px;
  border-radius: 999px;
  background: #5f6672;
  transition: background 0.2s;
}

.knob {
  position: absolute;
  top: 4px;
  left: 4px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  transition: transform 0.2s, background 0.2s;
}

.track.on {
  background: var(--color-bg-brand);
}

.track.on .knob {
  transform: translateX(16px);
  background: var(--color-text-primary);
}

.toggle:focus-visible .track {
  outline: 2px solid var(--color-bg-inverse);
  outline-offset: 2px;
}

.text {
  font-weight: 500;
  font-size: 14px;
  color: var(--color-text-primary);
}
</style>
