<script>
// Os blocos <ProfileSlot> são das tarefas dos colegas
import { mapState, mapActions } from 'pinia'
import AppNavbar from '@/components/AppNavbar.vue'
import ProfileSlot from '@/components/ProfileSlot.vue'
import ParticipationCard from '@/components/ParticipationCard.vue'
import starUrl from '@/assets/img/star.svg'
import AddBinForm from '@/components/AddBinForm.vue'
import { useUsersStore } from '@/stores/users'
import { useHubStore } from '@/stores/hub'
import { useExchangesStore } from '@/stores/exchanges'
import { useMissionsStore } from '@/stores/missions'
import { LANDING_URL } from '@/config'
import BinsLoggedList from '@/components/BinsLoggedList.vue'
import MonthlyMissionCard from '@/components/MonthlyMissionCard.vue'
import MyMissions from '@/components/MyMissions.vue'
import { localDate } from '@/data/dates'
import { calculateStartupRanking } from '@/data/ranking'

export default {
  name: 'ProfileView',
  data() {
    return { starUrl }
  },
  components: { AppNavbar, ProfileSlot, AddBinForm, BinsLoggedList, MonthlyMissionCard, ParticipationCard, MyMissions },
  computed: {
    ...mapState(useUsersStore, ['currentUser', 'isUserAdmin', 'users']),
    ...mapState(useHubStore, ['startups', 'wasteRecords']),
    ...mapState(useExchangesStore, ['getUserExchangedItemsCount', 'exchangeProposals']),
    ...mapState(useMissionsStore, ['missionsDoneTotal', 'hasMissionEnthusiast', 'missionCompletions']),

    user() {
      return this.currentUser
    },

    initials() {
      return (this.user?.name ?? '')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join('')
    },

    // zona vinda do Mapa de Calor (/profile?zoneId=B)
    addBinZoneId() {
      return String(this.$route.query.zoneId ?? '')
    },

    startup() {
      return this.startups.find((s) => s.id === this.user?.startupId)
    },

    startupRank() {
      if (this.user?.startupId == null) return null

      const month = localDate(new Date()).slice(0, 7)
      const ranking = calculateStartupRanking(
        this.startups,
        this.users,
        this.missionCompletions,
        this.wasteRecords,
        this.exchangeProposals,
        month,
      )
      const rank = ranking.find((startup) => startup.id === this.user.startupId)?.rank
      return rank == null ? null : `#${rank}`
    },
   
     earnedBadges() {
      const userId = this.user?.id
      if (userId == null) return []

      const badgeDefinitions = [
        {
          id: 'first-step',
          name: 'First Step',
          earned: this.missionsDoneTotal(userId) >= 1,
        },
        {
          id: 'mission-enthusiast',
          name: 'Mission Enthusiast',
          earned: this.hasMissionEnthusiast(userId),
        },
        {
          id: 'second-life',
          name: 'Second Life',
          earned: this.getUserExchangedItemsCount(userId) > 0,
        }
      ]

      return badgeDefinitions.filter((badge) => badge.earned)
    },

    stats() {
      return [
        { label: 'Start-up rank', value: this.startupRank },
        { label: 'Items swapped', value: this.getUserExchangedItemsCount(this.user?.id) },
        { label: 'Missions done', value: this.missionsDoneTotal(this.user?.id) },
      ]
    },
  },
  methods: {
    ...mapActions(useUsersStore, { signOut: 'logout' }),

    logout() {
      this.signOut()
      this.$router.push(LANDING_URL)
    },

    focusAddBin() {
      this.$refs.addBinForm.focusLiters()
    },
  },
}
</script>

<template>
  <div class="profile-page">
    <AppNavbar page="Profile" />

    <div class="content">
      <aside class="left">
        <section class="card user-card">
          <div class="identity">
            <span class="avatar" aria-hidden="true">{{ initials }}</span>
            <div class="identity-text">
              <h1 class="name">{{ user?.name }}</h1>
              <span v-if="isUserAdmin" class="role-badge">Hub manager</span>
              <!-- TODO (Margarida): badge principal -->
              <p class="email">{{ user?.email }}</p>
            </div>
          </div>

          <p v-if="startup" class="startup">
            <span class="startup-dot" />
            {{ startup.name }} · {{ startup.description }}
          </p>

          <div class="stats">
            <div v-for="stat in stats" :key="stat.label" class="stat">
              <p class="stat-value">{{ stat.value ?? '—' }}</p>
              <p class="stat-label">{{ stat.label }}</p>
            </div>
          </div>

          <button type="button" class="logout" @click="logout">Log out</button>
        </section>

       <ParticipationCard :user-id="user.id" />
        <section class="earned-badges" aria-labelledby="earned-badges-title">
          <h2 id="earned-badges-title">Earned badges</h2>
          <ul v-if="earnedBadges.length" class="earned-badges__list">
            <li v-for="badge in earnedBadges" :key="badge.id" class="earned-badges__item">
              <span class="earned-badges__icon" aria-hidden="true">
                <img :src="starUrl" alt="" />
              </span>
              <span>{{ badge.name }}</span>
            </li>
          </ul>
          <p v-else class="earned-badges__empty">No badges earned yet.</p>
        </section>
        <MonthlyMissionCard @add-bin="focusAddBin" />
      </aside>

      <main class="right">
        <AddBinForm id="add-bin" ref="addBinForm" :initial-zone-id="addBinZoneId" />
        <BinsLoggedList />
        <MyMissions :user-id="user.id" />
      </main>
    </div>
  </div>
</template>

<style scoped>
.profile-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 40px;
  min-height: 100vh;
  padding: 22px 32px 40px;
  background: var(--color-bg-app);
}

.content {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  width: 100%;
  max-width: 1376px;
}

.left {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 380px;
  flex-shrink: 0;
}

.right {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.card {
  border-radius: var(--radius-lg);
  background: var(--color-bg-page);
  box-shadow: var(--shadow-card);
}

.earned-badges {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  border-radius: var(--radius-lg);
  background: var(--color-bg-inverse);
  color: var(--color-text-on-inverse);
}

.earned-badges h2 {
  font-size: 17px;
  font-weight: 600;
}

.earned-badges__list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.earned-badges__item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px;
  border-radius: var(--radius-md);
  background: rgba(0, 0, 0, 0.35);
  font-size: 15px;
  font-weight: 600;
}

.earned-badges__icon {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  flex: 0 0 36px;
  border-radius: 50%;
  background: var(--color-bg-brand);
}

.earned-badges__icon img {
  width: 18px;
  height: 18px;
}

.earned-badges__empty {
  color: #d6e0da;
  font-size: 13px;
}

/* ---------- Cartão do utilizador ---------- */
.user-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
}

.identity {
  display: flex;
  align-items: center;
  gap: 16px;
}

.avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  flex-shrink: 0;
  border-radius: var(--radius-full);
  background: var(--color-bg-inverse);
  font-weight: 800;
  font-size: 22px;
  color: var(--color-bg-brand);
}

.identity-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  min-width: 0;
}

.name {
  font-family: var(--font-body);
  font-weight: 700;
  font-size: 22px;
  color: var(--color-text-primary);
}

.role-badge {
  padding: 4px 8px;
  border-radius: var(--radius-full);
  background: var(--color-bg-brand);
  font-weight: 600;
  font-size: 12px;
  line-height: 16px;
  color: var(--color-text-on-brand);
}

.email {
  font-size: 13px;
  color: var(--color-text-secondary);
  overflow-wrap: anywhere;
}

.startup {
  display: flex;
  align-items: center;
  align-self: flex-start;
  gap: 8px;
  padding: 8px 14px 8px 12px;
  border-radius: var(--radius-full);
  background: var(--color-bg-surface-mint);
  font-weight: 600;
  font-size: 13px;
  color: var(--color-text-primary);
}

.startup-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-bg-inverse);
}

.stats {
  display: flex;
  gap: 10px;
}

.stat {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  padding: 14px;
  border-radius: var(--radius-md);
  background: var(--color-bg-surface);
}

.stat-value {
  font-weight: 800;
  font-size: 26px;
  letter-spacing: -0.6px;
  color: var(--color-text-primary);
}

.stat-label {
  font-weight: 500;
  font-size: 11px;
  color: var(--color-text-secondary);
}

.logout {
  width: 100%;
  padding: 12px;
  border: 1.5px solid #f2705c;
  border-radius: 999px;
  background: none;
  font-family: inherit;
  font-weight: 700;
  font-size: 14px;
  color: var(--color-text-critical);
  cursor: pointer;
}

.logout:hover {
  background: #fdf0ee;
}

@media (max-width: 1000px) {
  .content {
    flex-direction: column;
  }

  .left {
    width: 100%;
  }
}
</style>
