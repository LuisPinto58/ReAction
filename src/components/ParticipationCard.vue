<template>
  <section class="participation" aria-labelledby="participation-title">
    <h2 id="participation-title" class="title">Individual participation</h2>

    <div class="numbers">
      <p class="rate">{{ rate }}%</p>
      <div class="detail">
        <p class="count">{{ shown }} of {{ goal }} missions this month</p>
        <p class="goal">Goal: {{ goal }} missions a month, one a week.</p>
      </div>
    </div>

    <div
      class="bar"
      role="progressbar"
      :aria-valuenow="rate"
      aria-valuemin="0"
      aria-valuemax="100"
      aria-label="Individual participation this month"
    >
      <span :style="{ width: rate + '%' }" />
    </div>
  </section>
</template>

<script>
import { mapState } from 'pinia'
import { useMissionsStore } from '@/stores/missions'
import { individualParticipationRate, MONTHLY_MISSION_GOAL } from '@/data/metrics'

export default {
  name: 'ParticipationCard',
  props: {
    userId: { type: Number, required: true },
    now: { type: Date, default: () => new Date() },
  },
  computed: {
    ...mapState(useMissionsStore, ['missionsDoneThisMonth']),
    goal() {
      return MONTHLY_MISSION_GOAL
    },
   
    doneThisMonth() {
      return this.missionsDoneThisMonth(this.userId, this.now)
    },

    shown() {
      return Math.min(this.doneThisMonth, this.goal)
    },
    
    rate() {
      return Math.round(individualParticipationRate(this.doneThisMonth))
    },
  },
}
</script>

<style scoped>
.participation {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 24px;
  border-radius: var(--radius-lg);
  background: var(--color-bg-surface-mint);
}

.title {
  font-weight: 600;
  font-size: 17px;
  color: var(--color-bg-inverse);
}

.numbers {
  display: flex;
  align-items: center;
  gap: 16px;
}

.rate {
  font-weight: 800;
  font-size: 44px;
  letter-spacing: -1.2px;
  color: var(--color-bg-inverse);
}

.detail {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.count {
  font-weight: 700;
  font-size: 13px;
}

.goal {
  font-size: 12px;
  line-height: 1.45;
  color: var(--color-text-secondary);
}

.bar {
  height: 6px;
  border-radius: var(--radius-full);
  background: var(--color-border-default);
  overflow: hidden;
}

.bar span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--color-bg-inverse);
  transition: width 0.4s;
}
</style>
