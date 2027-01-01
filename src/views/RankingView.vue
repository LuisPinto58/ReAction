<script>
import AppNavbar from '@/components/AppNavbar.vue'
import RankingPodium from '@/components/RankingPodium.vue'
import RankingRewardModal from '@/components/RankingRewardModal.vue'
import RankingTableItem from '@/components/RankingTableItem.vue'
import { localDate } from '@/data/dates'
import { calculateStartupRanking } from '@/data/ranking'
import { useExchangesStore } from '@/stores/exchanges'
import { useHubStore } from '@/stores/hub'
import { useMissionsStore } from '@/stores/missions'
import { load, save } from '@/stores/persist'
import { useUsersStore } from '@/stores/users'

export default {
  name: 'RankingView',
  components: { AppNavbar, RankingPodium, RankingRewardModal, RankingTableItem },
  data() {
    return {
      users: useUsersStore(),
      hub: useHubStore(),
      missions: useMissionsStore(),
      exchanges: useExchangesStore(),
      now: new Date(),
      timer: null,
      reward: null,
      rewardDismissals: load('rankingRewardDismissals', {}),
    }
  },
  computed: {
    startupRanking() {
      return this.getRankingForMonth(localDate(this.now).slice(0, 7))
    },
    podium() {
      return this.startupRanking.filter((startup) => startup.rank != null && startup.rank <= 3)
    },
    currentMonth() {
      return new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(this.now)
    },
  },
  mounted() {
    this.checkRankingReward(this.now)
    this.timer = setInterval(() => {
      this.now = new Date()
      this.checkRankingReward(this.now)
    }, 60 * 1000)
  },
  beforeUnmount() {
    clearInterval(this.timer)
  },
  methods: {
    getRankingForMonth(month) {
      const currentStartupId = this.users.currentUser?.startupId
      return calculateStartupRanking(
        this.hub.startups,
        this.users.users,
        this.missions.missionCompletions,
        this.hub.wasteRecords,
        this.exchanges.exchangeProposals,
        month,
      ).map((startup) => ({
        ...startup,
        displayName: startup.id === currentStartupId ? `${startup.name} · You` : startup.name,
        isCurrent: startup.id === currentStartupId,
        initial: startup.name
          .split(/\s+/)
          .map((word) => word[0])
          .join('')
          .slice(0, 2)
          .toUpperCase(),
      }))
    },
    checkRankingReward(now) {
      if (this.reward || !this.users.currentUser || !this.hub.hubConfig.rankingReward?.trim()) return

      const previousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      const completedMonth = localDate(previousMonth).slice(0, 7)

      const key = `${this.users.currentUser.id}:${completedMonth}`
      if (this.rewardDismissals[key]) return

      const currentStartup = this.getRankingForMonth(completedMonth).find(
        (startup) => startup.id === this.users.currentUser.startupId,
      )
      if (!currentStartup || currentStartup.rank == null || currentStartup.rank > 2) return

      this.reward = {
        month: completedMonth,
        rank: currentStartup.rank,
        startupName: currentStartup.name,
        reward: this.hub.hubConfig.rankingReward.trim(),
      }
    },
    dismissReward() {
      if (!this.reward || !this.users.currentUser) return
      const key = `${this.users.currentUser.id}:${this.reward.month}`
      this.rewardDismissals = { ...this.rewardDismissals, [key]: true }
      save('rankingRewardDismissals', this.rewardDismissals)
      this.reward = null
    },
  },
}
</script>

<template>
  <div class="ranking-page">
    <AppNavbar page="Ranking" />

    <main class="ranking-content">
      <header class="ranking-header">
        <div class="ranking-header__text">
          <p class="ranking-eyebrow">Ranking · {{ currentMonth }}</p>
          <h1>Start-up leaderboard</h1>
          <p class="ranking-description">
            Share of each start-up's members registered by the first of the month who completed at least one mission,
            logged a bin in the Sorting mission, or completed a swap this month.
          </p>
        </div>
        <span class="ranking-period">This month</span>
      </header>

      <RankingPodium :startups="podium" />
      <p v-if="!podium.length" class="ranking-empty">No start-ups have eligible collaborators this month yet.</p>

      <section class="leaderboard" aria-label="Start-up participation leaderboard">
        <table class="leaderboard__table">
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Start-up</th>
              <th scope="col">Participation rate</th>
            </tr>
          </thead>
          <tbody>
            <RankingTableItem
              v-for="startup in startupRanking"
              :key="startup.id"
              :startup="startup"
            />
          </tbody>
        </table>
      </section>
    </main>
    <RankingRewardModal
      v-if="reward"
      :rank="reward.rank"
      :startup-name="reward.startupName"
      :reward="reward.reward"
      @close="dismissReward"
    />
  </div>
</template>

<style scoped>
.ranking-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 40px;
  min-height: 100vh;
  padding: 22px 32px;
  background: var(--color-bg-app);
  font-family: var(--font-body);
}

.ranking-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
  max-width: 1376px;
}

.ranking-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.ranking-header__text {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ranking-eyebrow {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  color: var(--color-text-secondary);
}

.ranking-header h1 {
  font-size: 28px;
  line-height: 1.25;
}

.ranking-description {
  color: var(--color-text-secondary);
  font-size: 14px;
  line-height: 1.5;
}

.ranking-period {
  flex: 0 0 auto;
  padding: 10px 16px;
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-full);
  background: var(--color-bg-inverse);
  color: var(--color-text-on-inverse);
  font-size: 14px;
  font-weight: 600;
}

.ranking-empty {
  padding: 20px;
  border: 1px dashed var(--color-border-default);
  border-radius: var(--radius-md);
  color: var(--color-text-secondary);
  text-align: center;
}

.leaderboard {
  overflow: hidden;
  border-radius: var(--radius-lg);
  background: var(--color-bg-page);
  box-shadow: var(--shadow-card);
}

.leaderboard__table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

.leaderboard__table th {
  padding: 16px 24px 12px;
  color: var(--color-text-secondary);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.6px;
  text-transform: uppercase;
}

.leaderboard__table th:first-child {
  width: 72px;
}

.leaderboard__table th:last-child {
  width: 42%;
}

@media (max-width: 900px) {
  .ranking-page {
    padding: 22px 24px;
  }
}

@media (max-width: 600px) {
  .ranking-page {
    gap: 28px;
    padding: 16px;
  }

  .ranking-header {
    align-items: flex-start;
    flex-direction: column;
    gap: 16px;
  }

  .ranking-header h1 {
    font-size: 24px;
  }

  .leaderboard__table th {
    padding: 14px 12px 10px;
    font-size: 9px;
  }

  .leaderboard__table th:first-child {
    width: 42px;
  }

  .leaderboard__table th:last-child {
    width: 35%;
  }
}
</style>
