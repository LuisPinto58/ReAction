<template>
  <section class="card my-missions" aria-labelledby="my-missions-title">
    <header class="head">
      <h2 id="my-missions-title" class="title">My missions</h2>
      <div class="filters" role="group" aria-label="Filter missions">
        <button
          v-for="f in filters"
          :key="f.id"
          type="button"
          class="filter"
          :class="{ active: filter === f.id }"
          :aria-pressed="filter === f.id"
          @click="filter = f.id"
        >
          {{ f.label }}
        </button>
      </div>
    </header>

    <div v-if="!cards.length" class="empty">
      <p>{{ allCards.length ? 'No missions with this status.' : 'You haven’t joined any missions yet.' }}</p>
      <RouterLink v-if="!allCards.length" :to="{ name: 'missions' }" class="link">See this week’s missions</RouterLink>
    </div>

    <ul v-else class="list">
      <li v-for="card in cards" :key="card.mission.id" class="item">
        <div class="item__text">
          <span v-if="card.state" class="chip" :class="`chip--${card.state}`">{{ chipLabels[card.state] }}</span>
          <h3 class="item__title">{{ card.mission.title }}</h3>
          <p class="item__meta">{{ card.meta }}</p>
        </div>

        <div class="item__side">
          <!-- Só o autor vê o código (CODE · 4827), para o partilhar com quem está no local -->
          <span v-if="card.showCode" class="code">Code · {{ card.mission.code }}</span>
          <template v-if="card.canComplete">
            <strong class="time-left">{{ card.side }}</strong>
            <button type="button" class="complete" @click="codeMission = card.mission">Complete</button>
          </template>
          <span v-else-if="card.side" class="side-text">{{ card.side }}</span>
        </div>
      </li>
    </ul>

    <MissionCodeModal v-if="codeMission" :mission="codeMission" @close="codeMission = null" />
  </section>
</template>

<script>
import { mapState } from 'pinia'
import MissionCodeModal from './MissionCodeModal.vue'
import { useMissionsStore } from '@/stores/missions'
import {
  formatDay,
  formatTopWhen,
  missionStatus,
  parseDateTime,
  startsInLabel,
  timeLeftLabel,
} from '@/data/missions'

export default {
  name: 'MyMissions',
  components: { MissionCodeModal },
  props: {
    userId: { type: Number, required: true },
  },
  data() {
    return {
      now: new Date(),
      timer: null,
      filter: 'all',
      filters: [
        { id: 'all', label: 'All' },
        { id: 'signed_up', label: 'Signed up' },
        { id: 'completed', label: 'Completed' },
        { id: 'not_completed', label: 'Not completed' },
      ],
      chipLabels: { signed_up: 'Signed up', completed: 'Completed', not_completed: 'Not completed' },
      codeMission: null,
    }
  },
  computed: {
    ...mapState(useMissionsStore, ['communityMissions', 'hasJoined', 'participantStatus', 'spotsTaken']),

    myMissions() {
      return this.communityMissions.filter(
        (m) => m.selected && (this.hasJoined(m.id, this.userId) || m.authorId === this.userId),
      )
    },

    allCards() {
      const order = { ongoing: 0, scheduled: 1, closed: 2 }
      return this.myMissions
        .map((mission) => this.toCard(mission))
        .sort((a, b) => {
          if (a.status !== b.status) return order[a.status] - order[b.status]
          const diff = parseDateTime(a.mission.start) - parseDateTime(b.mission.start)
          return a.status === 'closed' ? -diff : diff
        })
    },

    cards() {
      return this.filter === 'all' ? this.allCards : this.allCards.filter((c) => c.state === this.filter)
    },
  },
  mounted() {
    this.timer = setInterval(() => (this.now = new Date()), 60 * 1000)
  },
  beforeUnmount() {
    clearInterval(this.timer)
  },
  methods: {
    zoneShort(zoneId) {
      return zoneId ? `Zone ${zoneId}` : 'Whole hub'
    },

    // Junta o que o cartão mostra: estado, linha de detalhe e lado direito 
    toCard(mission) {
      const status = missionStatus(mission, this.now)
      const state = this.participantStatus(mission.id, this.userId, this.now)
      const isAuthor = mission.authorId === this.userId
      const end = parseDateTime(mission.end)
      const people = `${this.spotsTaken(mission.id)} collaborators`
      const byYou = isAuthor ? ' · Proposed by you' : ''

      let meta
      let side = ''
      if (status === 'ongoing') {
        meta = `Ongoing · ends ${formatDay(end)} ${mission.end.slice(11, 16)} · ${people}${byYou}`
        if (state === 'signed_up') side = timeLeftLabel(end, this.now) 
      } else if (status === 'scheduled') {
        meta = `Scheduled · ${formatTopWhen(mission)} · ${this.zoneShort(mission.zoneId)}${byYou}`
        side = startsInLabel(parseDateTime(mission.start), this.now)
      } else {
        const closedOn = formatDay(end).split(' ').slice(1).join(' ')
        meta =
          state === 'completed'
            ? `Closed ${closedOn} · ${people}` 
            : `Closed ${closedOn} · ${this.zoneShort(mission.zoneId)}`
        if (state === 'not_completed') side = 'Code not entered'
      }

      return {
        mission,
        status,
        state,
        meta,
        side,
        showCode: isAuthor && status !== 'closed',
        canComplete: status === 'ongoing' && state === 'signed_up',
      }
    },
  },
}
</script>

<style scoped>
.card {
  border-radius: var(--radius-lg);
  background: var(--color-bg-page);
  box-shadow: var(--shadow-card);
}

.my-missions {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
}

.head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.title {
  font-weight: 600;
  font-size: 18px;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.filter {
  padding: 7px 14px;
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-full);
  background: var(--color-bg-page);
  font-weight: 500;
  font-size: 13px;
  color: var(--color-text-primary);
  cursor: pointer;
}

.filter.active {
  border-color: var(--color-bg-inverse);
  background: var(--color-bg-inverse);
  color: var(--color-text-on-inverse);
}

.list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 16px;
  border-radius: var(--radius-md);
  background: var(--color-bg-surface);
}

.item__text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  min-width: 0;
}

.chip {
  padding: 3px 8px;
  border-radius: var(--radius-full);
  font-weight: 700;
  font-size: 9px;
  letter-spacing: 0.6px;
  text-transform: uppercase;
}

.chip--signed_up {
  background: var(--color-bg-page);
  color: var(--color-text-primary);
}

.chip--completed {
  background: var(--color-bg-inverse);
  color: var(--color-text-on-inverse);
}

.chip--not_completed {
  background: var(--color-border-default);
  color: var(--color-text-secondary);
}

.item__title {
  font-weight: 600;
  font-size: 15px;
}

.item__meta {
  font-size: 12px;
  color: var(--color-text-secondary);
}

.item__side {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.code {
  padding: 4px 10px;
  border-radius: var(--radius-full);
  background: var(--color-bg-page);
  font-weight: 700;
  font-size: 10px;
  letter-spacing: 0.6px;
  text-transform: uppercase;
}

.time-left {
  font-weight: 700;
  font-size: 18px;
}

.side-text {
  font-size: 12px;
  color: var(--color-text-secondary);
}

.complete {
  padding: 8px 16px;
  border: 0;
  border-radius: var(--radius-full);
  background: var(--color-bg-inverse);
  font-weight: 700;
  font-size: 13px;
  color: var(--color-text-on-inverse);
  cursor: pointer;
}

.complete:hover {
  filter: brightness(1.15);
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 24px;
  border-radius: var(--radius-md);
  background: var(--color-bg-surface);
  font-size: 14px;
  color: var(--color-text-secondary);
}

.link {
  font-weight: 700;
  color: var(--color-text-positive);
  text-decoration: underline;
}

@media (max-width: 640px) {
  .item {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
