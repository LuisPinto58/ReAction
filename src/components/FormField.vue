<script>
// Figma: componente "Form field" — Label + Input + texto de ajuda opcional.
// Suporta estado de erro (frames "Login · Invalid email" e "Login · Incorrect hub PIN").
let nextId = 0 // cada campo tem um id único, para ligar a label ao input

export default {
  name: 'FormField',
  props: {
    modelValue: { type: [String, Number], default: '' },
    label: { type: String, required: true },
    placeholder: { type: String, default: '' },
    type: { type: String, default: 'text' },
    helper: { type: String, default: '' },
    error: { type: String, default: '' },
    readonly: { type: Boolean, default: false },
    inputmode: { type: String, default: undefined },
    maxlength: { type: [Number, String], default: undefined },
    max: { type: [Number, String], default: undefined }, // ex.: data máxima num campo type="date"
    autocomplete: { type: String, default: undefined },
  },
  emits: ['update:modelValue'],
  data() {
    nextId += 1
    return { id: `field-${nextId}` }
  },
  computed: {
    // v-model do componente: lê o valor do pai e avisa-o quando muda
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
  <div class="field">
    <label :for="id" class="label">{{ label }}</label>
    <div class="control" :class="{ invalid: error, readonly }">
      <slot :id="id">
        <input
          :id="id"
          v-model="model"
          :type="type"
          :placeholder="placeholder"
          :readonly="readonly"
          :inputmode="inputmode"
          :maxlength="maxlength"
          :max="max"
          :autocomplete="autocomplete"
          :aria-invalid="!!error"
          :aria-describedby="error || helper ? `${id}-msg` : undefined"
        />
      </slot>
    </div>
    <p v-if="error" :id="`${id}-msg`" class="error" role="alert">{{ error }}</p>
    <p v-if="helper" :id="error ? undefined : `${id}-msg`" class="helper">{{ helper }}</p>
  </div>
</template>

<style scoped>
.field {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
  width: 100%;
  min-width: 0;
}

.label {
  font-weight: 500;
  font-size: 13px;
  color: var(--color-text-primary);
}

.control {
  position: relative;
  display: flex;
  align-items: center;
  height: 50px;
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-sm);
  background: var(--color-bg-input);
  transition: border-color 0.15s;
}

.control:focus-within {
  border-color: var(--color-bg-inverse);
}

.control.invalid {
  border-color: var(--color-text-critical);
}

.control.readonly {
  background: var(--color-bg-surface);
}

.control :deep(input),
.control :deep(select) {
  width: 100%;
  height: 100%;
  padding: 0 var(--spacing-md);
  border: 0;
  border-radius: inherit;
  outline: none;
  background: transparent;
  font: inherit;
  font-size: 14px;
  color: var(--color-text-primary);
}

.control :deep(input::placeholder) {
  color: var(--color-text-placeholder);
}

.error {
  font-weight: 500;
  font-size: 13px;
  color: var(--color-text-error);
}

.helper {
  font-size: 12px;
  line-height: 1.5;
  color: var(--color-text-secondary);
}
</style>
