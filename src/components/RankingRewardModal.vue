<script>
import BrandButton from '@/components/BrandButton.vue'
import reUrl from '@/assets/img/re.svg'

export default {
  name: 'RankingRewardModal',
  components: { BrandButton },
  emits: ['close'],
  props: {
    rank: { type: Number, required: true },
    startupName: { type: String, required: true },
    reward: { type: String, required: true },
  },
  data() {
    return { reUrl }
  },
}
</script>

<template>
  <div class="ranking-reward-backdrop">
    <section
      class="ranking-reward-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ranking-reward-title"
    >
      <div class="ranking-reward__mascot">
        <img :src="reUrl" alt="" />
        <span class="ranking-reward__rank">#{{ rank }}</span>
      </div>
      <p class="ranking-reward__eyebrow">Monthly start-up ranking</p>
      <h2 id="ranking-reward-title">Ranking reward received!</h2>
      <p class="ranking-reward__position">
        {{ startupName }} finished {{ rank === 1 ? '1st' : '2nd' }} in this month’s ranking.
      </p>
      <div class="ranking-reward__details">
        <span>Reward</span>
        <strong>{{ reward }}</strong>
      </div>
      <BrandButton type="button" @click="$emit('close')">Got it</BrandButton>
    </section>
  </div>
</template>

<style scoped>
.ranking-reward-backdrop {
  position: fixed;
  z-index: 100;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 4px;
  background: rgba(17, 24, 39, 0.94);
}

.ranking-reward-modal {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  width: min(640px, calc(100vw - 8px));
  max-height: calc(100vh - 8px);
  overflow-y: auto;
  padding: 48px 44px 40px;
  border-radius: 36px;
  background: var(--color-bg-page);
  box-shadow: var(--shadow-card);
  text-align: center;
}

.ranking-reward__mascot {
  position: relative;
  width: 104px;
  height: 104px;
  margin-bottom: 12px;
}

.ranking-reward__mascot img {
  width: 100%;
  height: 100%;
}

.ranking-reward__rank {
  position: absolute;
  right: -5px;
  bottom: -3px;
  display: grid;
  width: 56px;
  height: 56px;
  place-items: center;
  border: 3px solid var(--color-bg-page);
  border-radius: var(--radius-full);
  background: var(--color-bg-brand);
  color: var(--color-text-primary);
  font-size: 22px;
  font-weight: 800;
}

.ranking-reward__eyebrow {
  color: var(--color-text-secondary);
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 1.4px;
  text-transform: uppercase;
}

.ranking-reward-modal h2 {
  font-size: 38px;
  line-height: 1.2;
}

.ranking-reward__position {
  color: var(--color-text-secondary);
  font-size: 20px;
  line-height: 1.5;
}

.ranking-reward__details {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  min-height: 104px;
  margin: 18px 0 20px;
  padding: 20px 24px;
  border-radius: 28px;
  background: var(--color-bg-surface-mint);
}

.ranking-reward__details span {
  color: var(--color-text-secondary);
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 1.2px;
  text-transform: uppercase;
}

.ranking-reward__details strong {
  font-size: 24px;
  line-height: 1.3;
}

.ranking-reward-modal :deep(.brand-button) {
  height: 70px;
  padding: 0 32px;
  font-size: 18px;
}

@media (max-width: 600px) {
  .ranking-reward-modal {
    gap: 10px;
    padding: 36px 22px 24px;
    border-radius: 28px;
  }

  .ranking-reward__mascot {
    width: 88px;
    height: 88px;
  }

  .ranking-reward__rank {
    width: 48px;
    height: 48px;
    font-size: 19px;
  }

  .ranking-reward__eyebrow {
    font-size: 12px;
  }

  .ranking-reward-modal h2 {
    font-size: 28px;
  }

  .ranking-reward__position {
    font-size: 16px;
  }

  .ranking-reward__details {
    min-height: 92px;
    margin: 10px 0;
    padding: 16px;
  }

  .ranking-reward__details strong {
    font-size: 19px;
  }
}
</style>
