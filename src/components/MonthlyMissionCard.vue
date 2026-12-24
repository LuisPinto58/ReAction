<template>
  <section class="mission">
    <div class="mission-head">
      <p class="mission-eyebrow">Monthly mission</p>
      <span class="mission-tag">Mandatory</span>
    </div>
    <h2 class="mission-title">Waste sorting <br> {{ monthName }}</h2>
    <div class="mission-stats">
      <div class="stat">
        <p class="stat-value">{{ numberOfBins() }}</p>
        <p class="stat-label">bins logged</p>
      </div>
      <div class="stat">
        <p class="stat-value">{{ myMonthKg.toFixed(1) }} kg</p>
        <p class="stat-label">sorted by you</p>
      </div>
      <div class="stat">
        <p class="stat-value">{{ daysLeft() }} d</p>
        <p class="stat-label">left</p>
      </div>
    </div>

    <p class="mission-text">Log every bin you sort. Each entry updates your zone on the heat map.</p>
    <BrandButton type="button" arrow-circle @click="$emit('add-bin')">Add bin</BrandButton>
  </section>
</template>

<script>
import { useUsersStore } from '@/stores/users.js';
import BrandButton from './BrandButton.vue';
import { mapState } from 'pinia';

export default {
  name: 'MonthlyMissionCard',
  components: { BrandButton },
  emits: ['add-bin'],
  computed: {
    monthName() {
      return new Date().toLocaleDateString('en-GB', { month: 'long' })
    },
    ...mapState(useUsersStore, ['myMonthBins', 'myMonthKg'])
  },
  methods: {
    numberOfBins() {
      return this.myMonthBins.length
    },
    daysLeft() {
      const today = new Date()
      const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()
      return lastDay - today.getDate()
    }
  },
}
</script>

<style scoped>
/* Cartão escuro (Figma: Monthly mission) */
.mission {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  padding: var(--spacing-lg);
  border-radius: var(--radius-lg);
  background: var(--color-bg-inverse);
  box-shadow: var(--shadow-card);
}

/* ---------- Cabeçalho ---------- */
.mission-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-xs);
}

.mission-eyebrow {
  font-weight: 700;
  font-size: 10px;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  color: var(--color-text-on-inverse-muted);
}

/* etiqueta lima "Mandatory" */
.mission-tag {
  padding: var(--spacing-2xs) var(--spacing-xs);
  border-radius: var(--radius-full);
  background: var(--color-bg-brand);
  font-weight: 700;
  font-size: 9px;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  color: var(--color-text-on-brand);
}

.mission-title {
  font-weight: 700;
  font-size: 24px;
  line-height: 1.15;
  color: var(--color-text-on-inverse);
}

/* ---------- Números ---------- */
.mission-stats {
  display: flex;
  gap: var(--spacing-lg);
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.stat-value {
  font-weight: 800;
  font-size: 20px;
  color: var(--color-bg-brand);
}

.stat-label {
  font-size: 11px;
  color: var(--color-text-on-inverse-muted);
}

.mission-text {
  font-size: 13px;
  line-height: 1.5;
  color: var(--color-text-on-inverse-muted);
}
</style>
