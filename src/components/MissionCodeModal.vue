<template>
  <Teleport to="body">
    <div class="backdrop" @click.self="close">
      <section class="modal" role="dialog" aria-modal="true" aria-labelledby="code-title" @keydown.esc="close">
        <!-- Mission code · Completed -->
        <template v-if="result">
          <span class="medal" aria-hidden="true"><img :src="starUrl" alt="" width="26" height="26" /></span>
          <h2 id="code-title" class="title">Mission completed!</h2>
          <p class="text">
            Now counts for your participation: {{ result.shown }} of {{ goal }} missions this month · {{ result.rate }}%.
          </p>
          <button ref="primary" type="button" class="primary" @click="close">
            <span>Back to profile</span>
            <AppIcon name="arrow-right" :size="20" />
          </button>
        </template>

        <form v-else novalidate class="form" @submit.prevent="submit">
          <p class="eyebrow">{{ mission.title }}</p>
          <h2 id="code-title" class="title">Mission code</h2>
          <p class="text">Enter the 4-digit code the mission author shared with you on site.</p>

          <label class="visually-hidden" for="mission-code">Mission code</label>
          <input
            id="mission-code"
            ref="input"
            v-model="code"
            class="code"
            :class="{ invalid: error }"
            inputmode="numeric"
            autocomplete="one-time-code"
            maxlength="4"
            placeholder="••••"
            :aria-invalid="!!error"
            aria-describedby="code-error"
            @input="onInput"
          />
          <p v-if="error" id="code-error" class="error" role="alert">{{ error }}</p>

          <div class="actions">
            <button type="button" class="secondary" @click="close">Cancel</button>
            <button type="submit" class="primary" :disabled="code.length !== 4">
              <span>Complete mission</span>
              <AppIcon name="arrow-right" :size="20" />
            </button>
          </div>
        </form>
      </section>
    </div>
  </Teleport>
</template>

<script>
import { mapActions } from 'pinia'
import AppIcon from '@/components/AppIcon.vue'
import { useMissionsStore } from '@/stores/missions'
import { MONTHLY_MISSION_GOAL } from '@/data/metrics'
import starUrl from '@/assets/img/star.svg'

export default {
  name: 'MissionCodeModal',
  components: { AppIcon },
  props: {
    mission: { type: Object, required: true },
  },
  emits: ['close'],
  data() {
    return { code: '', error: '', result: null, starUrl, goal: MONTHLY_MISSION_GOAL }
  },
  mounted() {
    document.body.style.overflow = 'hidden'
    this.$refs.input?.focus()
  },
  beforeUnmount() {
    document.body.style.overflow = ''
  },
  methods: {
    ...mapActions(useMissionsStore, ['completeMission']),

    // só aceita dígitos; ao voltar a escrever, o erro desaparece
    onInput() {
      this.code = this.code.replace(/\D/g, '').slice(0, 4)
      this.error = ''
    },

    submit() {
      const result = this.completeMission(this.mission.id, this.code)
      if (!result.ok) {
        this.error = result.message
        this.$refs.input?.focus()
        return
      }
      // "4 of 4": nunca mostra mais do que a meta (a taxa também nunca passa dos 100%)
      this.result = { shown: Math.min(result.doneThisMonth, this.goal), rate: result.rate }
      this.$nextTick(() => this.$refs.primary?.focus())
    },

    close() {
      this.$emit('close')
    },
  },
}
</script>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(17, 24, 39, 0.45);
}

.modal {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
  width: 100%;
  max-width: 420px;
  padding: 32px;
  border-radius: var(--radius-lg);
  background: var(--color-bg-page);
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.18);
}

.form {
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: 100%;
}

.eyebrow {
  font-weight: 700;
  font-size: 11px;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: var(--color-text-secondary);
}

.title {
  font-weight: 700;
  font-size: 24px;
}

.text {
  font-size: 14px;
  line-height: 1.5;
  color: var(--color-text-secondary);
}

.medal {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--color-bg-brand);
}

.code {
  width: 100%;
  height: 64px;
  border: 1.5px solid var(--color-border-default);
  border-radius: var(--radius-sm);
  outline: none;
  font: inherit;
  font-weight: 800;
  font-size: 30px;
  letter-spacing: 18px;
  text-align: center;
  text-indent: 18px; /* compensa o espaço depois do último dígito */
  transition: border-color 0.15s;
}

.code:focus {
  border-color: var(--color-bg-inverse);
}

.code.invalid {
  border-color: var(--color-text-critical);
}

.error {
  font-weight: 500;
  font-size: 13px;
  color: var(--color-text-error);
}

.actions {
  display: flex;
  gap: 10px;
  width: 100%;
  margin-top: 4px;
}

.primary,
.secondary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  height: 52px;
  padding: 0 22px;
  border-radius: var(--radius-full);
  font-weight: 700;
  font-size: 14px;
  cursor: pointer;
}

.primary {
  flex: 1;
  width: 100%;
  border: 0;
  background: var(--color-bg-brand);
  color: var(--color-text-on-brand);
}

.primary:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.secondary {
  border: 1px solid var(--color-border-default);
  background: var(--color-bg-page);
  color: var(--color-text-primary);
}
</style>
