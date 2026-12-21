<script>
// S05 · Welcome mission (Figma 409:2774): cartão dentro da página, só no primeiro acesso do colaborador.
import { mapActions } from 'pinia'
import { STORYLETS } from '@/data/storylets'
import { useStoryletsStore } from '@/stores/storylets'
import ReMascot from './ReMascot.vue'

export default {
  name: 'WelcomeStorylet',
  components: { ReMascot },
  data() {
    return { s05: STORYLETS.S05 }
  },
  computed: {
    // TODO (Margarida · Missões): esconder também quando o colaborador já tiver concluído uma missão
    visible() {
      return this.canShow('S05')
    },
  },
  methods: {
    ...mapActions(useStoryletsStore, ['canShow', 'chooseInline']),
  },
}
</script>

<template>
  <section v-if="visible" class="welcome" aria-labelledby="welcome-title">
    <div class="intro">
      <ReMascot :size="56" />
      <div class="text">
        <h2 id="welcome-title">{{ s05.title }}</h2>
        <p>{{ s05.message }}</p>
      </div>
    </div>

    <div class="mission">
      <div class="mission-text">
        <p class="eyebrow">{{ s05.details.label }}</p>
        <p class="mission-title">{{ s05.details.title }}</p>
        <p class="meta">{{ s05.details.text }}</p>
      </div>
      <div class="actions">
        <button
          v-for="choice in s05.choices"
          :key="choice.id"
          type="button"
          class="choice"
          :class="{ primary: choice.primary }"
          @click="chooseInline('S05', choice.id)"
        >
          {{ choice.label }}
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.welcome {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  width: 100%;
  padding: var(--spacing-lg);
  border-radius: var(--radius-lg);
  background: var(--color-bg-page);
  box-shadow: var(--shadow-card);
  font-family: var(--font-body);
}

.intro {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.text {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-2xs);
}

h2 {
  margin: 0;
  font-family: var(--font-body);
  font-weight: 700;
  font-size: 20px;
  line-height: 28px;
  color: var(--color-text-primary);
}

.text p,
.meta {
  font-family: var(--font-body);
  font-size: 14px;
  line-height: 20px;
  color: var(--color-text-secondary);
}

.mission {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  border-radius: var(--radius-md);
  background: var(--color-bg-surface);
}

.mission-text {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-2xs);
}

.eyebrow {
  font-family: var(--font-body);
  font-weight: 600;
  font-size: 11px;
  line-height: 16px;
  letter-spacing: 1.32px;
  color: var(--color-text-secondary);
}

.mission-title {
  font-family: var(--font-body);
  font-weight: 700;
  font-size: 16px;
  line-height: 24px;
  color: var(--color-text-primary);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.choice {
  height: 44px;
  padding: 0 20px;
  border: none;
  border-radius: var(--radius-full);
  background: #edede8;
  color: var(--color-text-primary);
  font-family: var(--font-body);
  font-weight: 700;
  font-size: 14px;
  cursor: pointer;
}

.choice.primary {
  background: var(--color-bg-inverse);
  color: var(--color-text-on-inverse);
}

.choice:focus-visible {
  outline: 2px solid var(--color-bg-inverse);
  outline-offset: 2px;
}
</style>
