<script>
// Pop-up dos storylets (frames S01–S06 no Figma). Montado uma vez no App.vue.
import { mapState, mapActions } from 'pinia'
import { useStoryletsStore } from '@/stores/storylets'
import ReMascot from './ReMascot.vue'
import AppIcon from './AppIcon.vue'

export default {
  name: 'StoryletModal',
  components: { ReMascot, AppIcon },
  data() {
    return {
      previousFocus: null, // onde estava o foco antes de o pop-up abrir
    }
  },
  computed: {
    ...mapState(useStoryletsStore, ['activeView']),
    activeId() {
      return this.activeView?.id ?? null
    },
  },
  watch: {
    // Enquanto a Re está aberta, a página por trás fica bloqueada até haver uma escolha:
    // sem scroll e sem foco/cliques (inert), para quem usa rato e para quem usa teclado.
    activeId: {
      async handler(id) {
        if (id) {
          // guarda onde estava o foco só quando o primeiro pop-up abre (não entre storylets em fila)
          if (!this.previousFocus) this.previousFocus = document.activeElement
          this.lockPage(true)
          await this.$nextTick()
          this.$refs.card?.querySelector('button')?.focus()
        } else {
          this.lockPage(false)
          // ao fechar, o foco volta ao sítio onde estava (se ainda existir na página)
          if (this.previousFocus?.isConnected) this.previousFocus.focus()
          this.previousFocus = null
        }
      },
      immediate: true,
    },
  },
  beforeUnmount() {
    this.lockPage(false)
  },
  methods: {
    ...mapActions(useStoryletsStore, ['choose']),

    lockPage(locked) {
      document.documentElement.style.overflow = locked ? 'hidden' : ''
      document.body.style.overflow = locked ? 'hidden' : ''
      const app = document.getElementById('app')
      if (app) app.inert = locked
    },

    // Tab e Shift+Tab andam só entre os botões do pop-up
    trapFocus(event) {
      if (event.key !== 'Tab') return
      const buttons = [...(this.$refs.card?.querySelectorAll('button') ?? [])]
      if (!buttons.length) return
      const first = buttons[0]
      const last = buttons[buttons.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    },
  },
}
</script>

<template>
  <Teleport to="body">
    <Transition name="storylet">
      <div v-if="activeView" class="backdrop">
        <section
          ref="card"
          class="storylet"
          role="dialog"
          aria-modal="true"
          @keydown="trapFocus"
          :aria-labelledby="`storylet-title-${activeView.id}`"
        >
          <header class="announcement">
            <ReMascot
              :medallion="activeView.medallion"
              :medallion-text="activeView.medallionText"
            />
            <div class="text">
              <p v-if="activeView.eyebrow" class="eyebrow">{{ activeView.eyebrow }}</p>
              <h2 :id="`storylet-title-${activeView.id}`" class="title">
                {{ activeView.title }}
              </h2>
              <p class="message">Re: “{{ activeView.message }}”</p>
            </div>
          </header>

          <div v-if="activeView.details" class="details">
            <p v-if="activeView.details.label" class="eyebrow">
              {{ activeView.details.label }}
            </p>
            <p class="details-title" :class="{ large: activeView.details.text }">
              {{ activeView.details.title }}
            </p>
            <p v-if="activeView.details.text" class="details-text">
              {{ activeView.details.text }}
            </p>
          </div>

          <div class="actions">
            <button
              v-for="choice in activeView.choices"
              :key="choice.id"
              type="button"
              class="choice"
              :class="{ primary: choice.primary }"
              @click="choose(choice.id)"
            >
              <span>{{ choice.label }}</span>
              <AppIcon v-if="choice.primary" name="arrow-right" :size="20" />
            </button>
          </div>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(17, 24, 39, 0.45);
  overscroll-behavior: contain;
}

.storylet {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
  width: 100%;
  max-width: 460px;
  max-height: calc(100vh - 48px);
  overflow-y: auto;
  padding: 32px;
  border-radius: var(--radius-lg);
  background: var(--color-bg-page);
  box-shadow: var(--shadow-card);
  font-family: var(--font-body);
}

.announcement {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-md);
}

.text,
.details {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-2xs);
  width: 100%;
  text-align: center;
}

.eyebrow {
  font-family: var(--font-body);
  font-weight: 600;
  font-size: 11px;
  line-height: 16px;
  letter-spacing: 1.32px;
  color: var(--color-text-secondary);
}

.title {
  margin: 0;
  font-family: var(--font-body);
  font-weight: 700;
  font-size: 28px;
  line-height: 38px;
  color: var(--color-text-primary);
}

.message,
.details-text {
  font-family: var(--font-body);
  font-size: 14px;
  line-height: 20px;
  color: var(--color-text-secondary);
}

/* Fala da Re numa coluna mais estreita, com linhas equilibradas (como no Figma) */
.message {
  max-width: 340px;
  margin: 0 auto;
  text-wrap: balance;
}

.details {
  padding: var(--spacing-md);
  border-radius: var(--radius-md);
  background: var(--color-bg-surface-mint);
}

.details-title {
  font-family: var(--font-body);
  font-weight: 700;
  font-size: 16px;
  line-height: 24px;
  color: var(--color-text-primary);
}

.details-title.large {
  font-size: 18px;
}

.actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.choice {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 52px;
  padding: 0 var(--spacing-lg);
  border: none;
  border-radius: var(--radius-full);
  background: var(--color-bg-surface-mint);
  color: var(--color-text-on-brand);
  font-family: var(--font-body);
  font-weight: 700;
  font-size: 14px;
  text-align: left;
  cursor: pointer;
  transition: filter 0.15s ease;
}

.choice.primary {
  background: var(--color-bg-brand);
}

.choice:hover {
  filter: brightness(0.96);
}

.choice:focus-visible {
  outline: 2px solid var(--color-bg-inverse);
  outline-offset: 2px;
}

.storylet-enter-active,
.storylet-leave-active {
  transition: opacity 0.2s ease;
}

.storylet-enter-from,
.storylet-leave-to {
  opacity: 0;
}
</style>
