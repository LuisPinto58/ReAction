<template>
  <div class="missions-page">
    <AppNavbar page="Missions" />

    <div class="content">
      <!-- ---------- Cabeçalho ---------- -->
      <header class="page-head">
        <div class="page-head__text">
          <p class="eyebrow">Missions</p>
          <h1 class="page-title">Act together</h1>
          <p class="page-sub">Propose, vote and join the missions that move your hub forward.</p>
        </div>
        <p class="voting-pill"><span class="voting-dot" />{{ votingLabel }}</p>
      </header>

      <!-- ---------- Missão mensal de Triagem (obrigatória, sempre «A decorrer») ---------- -->
      <section class="featured" aria-label="Monthly mission">
        <div class="featured__text">
          <p class="featured__eyebrow">
            Monthly mission · Featured
            <span class="mandatory">Mandatory</span>
          </p>
          <h2 class="featured__title">Waste sorting · {{ monthLabel }}</h2>
          <p class="featured__desc">Every collaborator logs the bins they sort, from their profile. It runs all month.</p>
        </div>

        <div class="featured__stats">
          <div class="featured__stat">
            <strong>{{ sortingJoinedPercent }}%</strong>
            <span>of the hub joined</span>
          </div>
          <div class="featured__stat">
            <strong>{{ sortedKgLabel }} kg</strong>
            <span>sorted so far</span>
          </div>
          <RouterLink :to="{ name: 'profile' }" class="profile-cta">
            Go to my profile
            <span class="profile-cta__arrow"><AppIcon name="arrow-right" :size="14" color="#fff" /></span>
          </RouterLink>
        </div>
      </section>

      <div class="columns">
        <!-- ---------- Votação das propostas para a próxima semana ---------- -->
        <section class="card vote">
          <header class="card-head">
            <h2 class="card-title">Vote for next week's missions</h2>
            <p class="card-sub">Live results · the 3 most voted go ahead</p>
          </header>

          <p v-if="!votingList.length" class="empty">
            No proposals yet this week. Missions with the most votes on Sunday go ahead next week.
          </p>

          <!-- TransitionGroup anima a troca de posições quando alguém vota -->
          <TransitionGroup v-else name="rank" tag="ul" class="vote-list">
            <li v-for="(mission, index) in votingList" :key="mission.id" class="vote-item">
              <div class="cover cover--thumb" :style="{ background: cover(mission) }" />

              <div class="vote-item__text">
                <h3 class="vote-item__title">{{ mission.title }}</h3>
                <p class="meta">Proposed by {{ authorLabel(mission) }}</p>
                <p class="meta">Max {{ mission.maxPeople }} · {{ whenLabel(mission) }} · {{ zoneLabel(mission) }}</p>
                <div class="vote-bar" :class="{ 'vote-bar--top': index < 3 }">
                  <span :style="{ width: voteShare(mission) + '%' }" />
                </div>
              </div>

              <div class="vote-item__action">
                <strong class="vote-count">{{ votesCount(mission.id) }}</strong>
                <button
                  v-if="hasVoted(mission.id, currentUser.id)"
                  type="button"
                  class="pill pill--done"
                  disabled
                >
                  Voted ✓
                </button>
                <button v-else type="button" class="pill pill--brand" @click="vote(mission)">Vote</button>
              </div>
            </li>
          </TransitionGroup>
        </section>

        <!-- ---------- Propor uma missão ---------- -->
        <ProposeMissionForm :now="now" class="propose-col" />
      </div>

      <!-- ---------- Top 3 desta semana ---------- -->
      <section class="card top">
        <header class="top__head">
          <div class="card-head">
            <h2 class="card-title">This week's top 3</h2>
            <p class="card-sub">Chosen by the hub last week · pick the ones you want to join</p>
          </div>
          <p v-if="topList.length" class="joined-count">Joined {{ joinedTopCount }} of {{ topList.length }}</p>
        </header>

        <p v-if="!topList.length" class="empty">
          No missions this week. Vote above to choose next week's top 3.
        </p>

        <ul v-else class="top-list">
          <li v-for="(mission, index) in topList" :key="mission.id" class="top-item">
            <div class="cover cover--wide" :style="{ background: cover(mission) }" />
            <p class="top-item__rank">
              <strong>#{{ index + 1 }}</strong>
              <span>{{ topWhenLabel(mission) }}</span>
            </p>
            <h3 class="top-item__title">{{ mission.title }}</h3>
            <div class="top-item__foot">
              <span class="spots">{{ spotsTaken(mission.id) }}/{{ mission.maxPeople }} spots</span>
              <button
                type="button"
                class="pill"
                :class="joinButton(mission).className"
                :disabled="joinButton(mission).disabled"
                @click="join(mission)"
              >
                {{ joinButton(mission).label }}
              </button>
            </div>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from 'pinia'
import AppNavbar from '@/components/AppNavbar.vue'
import AppIcon from '@/components/AppIcon.vue'
import ProposeMissionForm from '@/components/ProposeMissionForm.vue'
import { useMissionsStore } from '@/stores/missions'
import { useUsersStore } from '@/stores/users'
import { useHubStore } from '@/stores/hub'
import { useStoryletsStore, formatKg } from '@/stores/storylets'
import { wasteWeightKg } from '@/data/metrics'
import { localDate } from '@/data/dates'
import {
  coverBackground,
  formatMissionWhen,
  formatTopWhen,
  formatZone,
  missionStatus,
  monthName,
  parseDateTime,
  votingClosesLabel,
} from '@/data/missions'

export default {
  name: 'MissionsView',
  components: { AppNavbar, AppIcon, ProposeMissionForm },
  data() {
    return {
      now: new Date(), // atualizado a cada minuto: os estados e a pílula da votação mudam sozinhos
      timer: null,
    }
  },
  computed: {
    ...mapState(useUsersStore, ['currentUser', 'users', 'isUserAdmin', 'collaboratorsCount']),
    ...mapState(useHubStore, ['hubZones', 'startups', 'wasteRecords']),
    ...mapState(useMissionsStore, [
      'votingMissions',
      'topThree',
      'votesCount',
      'hasVoted',
      'spotsTaken',
      'hasJoined',
    ]),

    votingLabel() {
      return votingClosesLabel(this.now)
    },
    monthLabel() {
      return monthName(this.now)
    },

    // ----- Cartão da Triagem (só registos do mês atual) -----
    monthRecords() {
      const month = localDate(this.now).slice(0, 7)
      return this.wasteRecords.filter((r) => r.date.slice(0, 7) === month)
    },
    /** % de colaboradores que já registaram pelo menos 1 contentor este mês */
    sortingJoinedPercent() {
      const collaboratorIds = new Set(this.users.filter((u) => u.role === 'user').map((u) => u.id))
      const joined = new Set(this.monthRecords.map((r) => r.userId).filter((id) => collaboratorIds.has(id)))
      return this.collaboratorsCount ? Math.round((joined.size / this.collaboratorsCount) * 100) : 0
    },
    sortedKgLabel() {
      return formatKg(this.monthRecords.reduce((sum, r) => sum + wasteWeightKg(r), 0))
    },

    // ----- Listas -----
    votingList() {
      return this.votingMissions(this.now)
    },
    topList() {
      return this.topThree(this.now)
    },
    maxVotes() {
      return Math.max(1, ...this.votingList.map((m) => this.votesCount(m.id)))
    },
    joinedTopCount() {
      return this.topList.filter((m) => this.hasJoined(m.id, this.currentUser.id)).length
    },
  },
  created() {
    this.closeVoting(this.now) // fecha as votações de semanas já terminadas (escolhe o top 3)
  },
  mounted() {
    this.checkMissionNeedsTeam()
    this.timer = setInterval(() => {
      this.now = new Date()
      this.closeVoting(this.now)
      this.checkMissionNeedsTeam()
    }, 60 * 1000)
  },
  beforeUnmount() {
    clearInterval(this.timer)
  },
  methods: {
    ...mapActions(useMissionsStore, ['voteMission', 'joinMission', 'closeVoting']),

    cover: coverBackground,

    whenLabel(mission) {
      return formatMissionWhen(mission)
    },
    topWhenLabel(mission) {
      return formatTopWhen(mission)
    },
    zoneLabel(mission) {
      return formatZone(mission.zoneId, this.hubZones)
    },

    /** "Rui · Solaria" (nome do autor e start-up). O gestor não tem start-up. */
    authorLabel(mission) {
      if (mission.authorId === this.currentUser.id) return 'you'
      const author = this.users.find((u) => u.id === mission.authorId)
      const name = author?.name ?? mission.demoAuthor?.name ?? 'a colleague'
      if (author?.role === 'admin') return `${name} · Hub manager`
      const startupId = author ? author.startupId : mission.demoAuthor?.startupId
      const startup = this.startups.find((s) => s.id === startupId)
      return startup ? `${name} · ${startup.name}` : name
    },

    /** Largura da barra: votos desta proposta em relação à mais votada */
    voteShare(mission) {
      return Math.round((this.votesCount(mission.id) / this.maxVotes) * 100)
    },

    vote(mission) {
      this.voteMission(mission.id, this.currentUser.id, this.now)
    },

    /** Texto e estado do botão de cada cartão do top 3 */
    joinButton(mission) {
      if (this.hasJoined(mission.id, this.currentUser.id)) {
        return { label: 'Joined ✓', className: 'pill--done', disabled: true }
      }
      if (missionStatus(mission, this.now) === 'closed') {
        return { label: 'Closed', className: 'pill--muted', disabled: true }
      }
      if (this.spotsTaken(mission.id) >= mission.maxPeople) {
        return { label: 'Full', className: 'pill--muted', disabled: true }
      }
      return { label: 'Join', className: 'pill--brand', disabled: false }
    },

    join(mission) {
      this.joinMission(mission.id, this.currentUser.id, this.now)
    },

    /**
     * S02 · "This mission needs a team": missão do top 3 que começa dentro de 24 h,
     * com menos de metade das vagas, e em que o colaborador ainda não está inscrito.
     */
    checkMissionNeedsTeam() {
      if (this.isUserAdmin) return
      const storylets = useStoryletsStore()
      for (const mission of this.topList) {
        const start = parseDateTime(mission.start)
        const hoursToStart = (start - this.now) / 3600e3
        const filled = this.spotsTaken(mission.id)
        if (hoursToStart <= 0 || hoursToStart > 24) continue
        if (filled >= mission.maxPeople / 2 || this.hasJoined(mission.id, this.currentUser.id)) continue

        const time = mission.start.slice(11, 16)
        const day = localDate(start) === localDate(this.now) ? 'today' : 'tomorrow'
        storylets.showStorylet('S02', {
          missionId: mission.id,
          missionTitle: mission.title,
          filled,
          max: mission.maxPeople,
          startsLabel: `${day} at ${time}`,
          whenLabel: formatTopWhen(mission),
        })
      }
    },
  },
}
</script>

<style scoped>
.missions-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 32px;
  min-height: 100vh;
  padding: 22px 32px 56px;
  background: var(--color-bg-app);
}

.content {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  max-width: 1376px;
}

/* ---------- Cabeçalho ---------- */
.page-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 8px;
}

.page-head__text {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.eyebrow {
  font-weight: 700;
  font-size: 11px;
  letter-spacing: 1.2px;
  text-transform: uppercase;
  color: var(--color-text-primary);
}

.page-title {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 44px;
  line-height: 1;
  letter-spacing: -1px;
}

.page-sub {
  font-size: 14px;
  color: var(--color-text-secondary);
}

.voting-pill {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  padding: 8px 14px;
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-full);
  background: var(--color-bg-page);
  font-weight: 500;
  font-size: 12px;
}

.voting-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--color-status-ok);
}

/* ---------- Missão mensal (cartão escuro) ---------- */
.featured {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 26px 32px;
  border-radius: var(--radius-lg);
  background: var(--color-bg-inverse);
  color: var(--color-text-on-inverse);
}

.featured__text {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.featured__eyebrow {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  font-size: 12px;
  letter-spacing: 1.2px;
  text-transform: uppercase;
}

.mandatory {
  padding: 3px 8px;
  border-radius: var(--radius-full);
  background: var(--color-bg-brand);
  font-size: 10px;
  letter-spacing: 0.6px;
  color: var(--color-text-on-brand);
}

.featured__title {
  font-weight: 700;
  font-size: 26px;
}

.featured__desc {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.85);
}

.featured__stats {
  display: flex;
  align-items: center;
  gap: 32px;
  flex-shrink: 0;
}

.featured__stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.featured__stat strong {
  font-weight: 800;
  font-size: 30px;
  letter-spacing: -0.6px;
  color: var(--color-bg-brand);
}

.featured__stat span {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.75);
}

.profile-cta {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 5px 5px 5px 20px;
  border-radius: var(--radius-full);
  background: var(--color-bg-brand);
  font-weight: 700;
  font-size: 14px;
  color: var(--color-text-on-brand);
  transition: filter 0.15s;
}

.profile-cta:hover {
  filter: brightness(0.96);
}

.profile-cta__arrow {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #111827;
}

/* ---------- Cartões ---------- */
.columns {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 400px;
  gap: 16px;
  align-items: start;
}

.card {
  border-radius: var(--radius-lg);
  background: var(--color-bg-page);
  box-shadow: var(--shadow-card);
}

.card-head {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.card-title {
  font-weight: 600;
  font-size: 18px;
}

.card-sub {
  font-size: 13px;
  color: var(--color-text-secondary);
}

.empty {
  padding: 24px;
  border-radius: var(--radius-md);
  background: var(--color-bg-surface);
  font-size: 14px;
  text-align: center;
  color: var(--color-text-secondary);
}

.cover {
  flex-shrink: 0;
  border-radius: var(--radius-sm);
}

/* ---------- Votação ---------- */
.vote {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
}

.vote-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.vote-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 10px 16px 10px 10px;
  border-radius: var(--radius-md);
  background: var(--color-bg-surface);
}

.cover--thumb {
  width: 72px;
  height: 72px;
}

.vote-item__text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.vote-item__title {
  font-weight: 600;
  font-size: 17px;
}

.meta {
  font-size: 13px;
  color: var(--color-text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.vote-bar {
  width: min(300px, 100%);
  height: 3px;
  margin-top: 4px;
  border-radius: 2px;
  background: var(--color-border-default);
  overflow: hidden;
}

.vote-bar span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--color-text-secondary);
  transition: width 0.3s;
}

/* as 3 mais votadas (as que avançam) ficam com a barra verde-escura */
.vote-bar--top span {
  background: var(--color-bg-inverse);
}

.vote-item__action {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  min-width: 72px;
}

.vote-count {
  font-weight: 700;
  font-size: 20px;
}

/* animação "Live results" */
.rank-move {
  transition: transform 0.35s ease;
}

/* ---------- Botões pílula (Vote, Voted ✓, Join, Joined ✓) ---------- */
.pill {
  padding: 7px 16px;
  border: 0;
  border-radius: var(--radius-full);
  font-weight: 700;
  font-size: 12px;
  white-space: nowrap;
  cursor: pointer;
  transition: filter 0.15s;
}

.pill--brand {
  background: var(--color-bg-brand);
  color: var(--color-text-on-brand);
}

.pill--brand:hover {
  filter: brightness(0.95);
}

.pill--done {
  background: var(--color-bg-inverse);
  color: var(--color-text-on-inverse);
  cursor: default;
}

.pill--muted {
  background: var(--color-border-default);
  color: var(--color-text-secondary);
  cursor: not-allowed;
}

/* ---------- Top 3 ---------- */
.top {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
}

.top__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.joined-count {
  font-weight: 600;
  font-size: 14px;
  color: var(--color-text-positive);
}

.top-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.top-item {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px 10px 14px;
  border-radius: var(--radius-md);
  background: var(--color-bg-surface);
}

.cover--wide {
  width: 100%;
  height: 96px;
}

.top-item__rank {
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding: 0 4px;
}

.top-item__rank strong {
  font-weight: 800;
  font-size: 18px;
}

.top-item__rank span {
  font-size: 12px;
  color: var(--color-text-secondary);
}

.top-item__title {
  padding: 0 4px;
  font-weight: 600;
  font-size: 15px;
}

.top-item__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 4px;
}

.spots {
  font-size: 12px;
  color: var(--color-text-secondary);
}

/* ---------- Ecrãs mais pequenos ---------- */
@media (max-width: 1100px) {
  .featured {
    flex-direction: column;
    align-items: flex-start;
  }
  .columns {
    /* minmax(0, …): sem isto, os textos numa só linha (.meta) alargavam a coluna para lá do ecrã */
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 720px) {
  .missions-page {
    padding: 16px;
  }
  .page-head {
    flex-direction: column;
    align-items: flex-start;
  }
  .page-title {
    font-size: 34px;
  }
  .featured__stats {
    flex-wrap: wrap;
    gap: 20px;
  }
  .top-list {
    grid-template-columns: 1fr;
  }
  /* votação no telemóvel: menos margens e imagem mais pequena, para o título ter espaço */
  .vote {
    padding: 18px;
  }
  .vote-item {
    gap: 12px;
    padding: 10px 12px 10px 10px;
  }
  .cover--thumb {
    width: 48px;
    height: 48px;
  }
  .vote-item__title {
    font-size: 15px;
  }
  .vote-item__action {
    min-width: 64px;
  }
}
</style>
