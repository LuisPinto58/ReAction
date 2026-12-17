<script setup>
// Pop-up dos storylets (frames S01–S06 no Figma). Montado uma vez no App.vue.
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useStoryletsStore } from '@/stores/storylets'
import ReMascot from './ReMascot.vue'
import AppIcon from './AppIcon.vue'

const storylets = useStoryletsStore()
const card = ref(null)

// Enquanto a Re está aberta, a página por trás fica bloqueada até haver uma escolha:
// sem scroll e sem foco/cliques (inert), para quem usa rato e para quem usa teclado.
let previousFocus = null

function lockPage(locked) {
  document.documentElement.style.overflow = locked ? 'hidden' : ''
  document.body.style.overflow = locked ? 'hidden' : ''
  const app = document.getElementById('app')
  if (app) app.inert = locked
}

watch(
  () => storylets.activeView?.id,
  async (id) => {
    if (id) {
      // guarda onde estava o foco só quando o primeiro pop-up abre (não entre storylets em fila)
      if (!previousFocus) previousFocus = document.activeElement
      lockPage(true)
      await nextTick()
      card.value?.querySelector('button')?.focus()
    } else {
      lockPage(false)
      // ao fechar, o foco volta ao sítio onde estava (se ainda existir na página)
      if (previousFocus?.isConnected) previousFocus.focus()
      previousFocus = null
    }
  },
  { immediate: true },
)

// Tab e Shift+Tab andam só entre os botões do pop-up
function trapFocus(event) {
  if (event.key !== 'Tab') return
  const buttons = [...(card.value?.querySelectorAll('button') ?? [])]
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
}

onBeforeUnmount(() => lockPage(false))
</script>

<template>
  <Teleport to="body">
    <Transition name="storylet">
      <div v-if="storylets.activeView" class="backdrop">
        <section
          ref="card"
          class="storylet"
          role="dialog"
          aria-modal="true"
          @keydown="trapFocus"
          :aria-labelledby="`storylet-title-${storylets.activeView.id}`"
        >
          <header class="announcement">
            <ReMascot
              :medallion="storylets.activeView.medallion"
              :medallion-text="storylets.activeView.medallionText"
            />
            <div class="text">
              <p v-if="storylets.activeView.eyebrow" class="eyebrow">{{ storylets.activeView.eyebrow }}</p>
              <h2 :id="`storylet-title-${storylets.activeView.id}`" class="title">
                {{ storylets.activeView.title }}
              </h2>
              <p class="message">Re: “{{ storylets.activeView.message }}”</p>
            </div>
          </header>

          <div v-if="storylets.activeView.details" class="details">
            <p v-if="storylets.activeView.details.label" class="eyebrow">
              {{ storylets.activeView.details.label }}
            </p>
            <p class="details-title" :class="{ large: storylets.activeView.details.text }">
              {{ storylets.activeView.details.title }}
            </p>
            <p v-if="storylets.activeView.details.text" class="details-text">
              {{ storylets.activeView.details.text }}
            </p>
          </div>

          <div class="actions">
            <button
              v-for="choice in storylets.activeView.choices"
              :key="choice.id"
              type="button"
              class="choice"
              :class="{ primary: choice.primary }"
              @click="storylets.choose(choice.id)"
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
