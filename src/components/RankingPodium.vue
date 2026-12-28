<script>
export default {
  name: 'RankingPodium',
  props: {
    startups: { type: Array, required: true },
  },
}
</script>

<template>
  <section class="podium" aria-label="Top three start-ups">
    <article
      v-for="startup in startups"
      :key="startup.rank"
      class="podium-card"
      :class="[`podium-card--rank-${startup.rank}`, { 'podium-card--current': startup.isCurrent }]"
    >
      <span class="podium-card__rank">#{{ startup.rank }}</span>
      <span class="podium-card__logo" aria-hidden="true">{{ startup.initial }}</span>
      <h2 class="podium-card__name">{{ startup.displayName }}</h2>
      <span v-if="startup.isCurrent" class="podium-card__current">Your start-up</span>
      <strong class="podium-card__rate">{{ startup.participation }}%</strong>
    </article>
  </section>
</template>

<style scoped>
.podium {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  align-items: end;
  gap: 16px;
}

.podium-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  min-height: 224px;
  padding: 20px 16px;
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-md);
  background: var(--color-bg-page);
  color: var(--color-text-primary);
  text-align: center;
}

.podium-card--rank-1 {
  min-height: 252px;
  border-color: var(--color-bg-inverse);
  background: var(--color-bg-inverse);
  color: var(--color-text-on-inverse);
}

.podium-card--current:not(.podium-card--rank-1) {
  background: var(--color-bg-surface-mint);
}

.podium-card__rank {
  align-self: flex-start;
  padding: 5px 10px;
  border-radius: var(--radius-full);
  background: var(--color-bg-app);
  color: var(--color-text-primary);
  font-size: 12px;
  font-weight: 700;
}

.podium-card--rank-1 .podium-card__rank {
  background: var(--color-bg-brand);
}

.podium-card__logo {
  display: grid;
  width: 48px;
  height: 48px;
  place-items: center;
  border-radius: 16px;
  background: var(--color-bg-brand);
  color: var(--color-text-primary);
  font-size: 20px;
  font-weight: 800;
}

.podium-card__name {
  font-size: 18px;
}

.podium-card__current {
  color: var(--color-text-positive);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.8px;
  text-transform: uppercase;
}

.podium-card--rank-1 .podium-card__current {
  color: var(--color-bg-brand);
}

.podium-card__rate {
  margin-top: auto;
  color: var(--color-text-positive);
  font-size: 28px;
}

.podium-card--rank-1 .podium-card__rate {
  color: var(--color-bg-brand);
}

@media (max-width: 600px) {
  .podium {
    grid-template-columns: 1fr;
    align-items: stretch;
    gap: 12px;
  }

  .podium-card,
  .podium-card--rank-1 {
    display: grid;
    grid-template-columns: auto 48px minmax(0, 1fr) auto;
    min-height: 0;
    align-items: center;
    gap: 12px;
    padding: 14px;
    text-align: left;
  }

  .podium-card__rank {
    grid-row: span 2;
  }

  .podium-card__logo {
    grid-row: span 2;
  }

  .podium-card__name {
    font-size: 15px;
  }

  .podium-card__current {
    grid-column: 3;
    grid-row: 2;
    text-align: left;
  }

  .podium-card__rate {
    grid-column: 4;
    grid-row: 1 / span 2;
    margin: 0;
    font-size: 22px;
  }
}
</style>
