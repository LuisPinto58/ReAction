// Notificações calculadas a partir das outras stores; só se guarda o que já foi lido
import { defineStore } from 'pinia'
import { load, save } from './persist'
import { localDate, parseLocalDate } from '@/data/dates'
import { getHeatMapZones } from '@/data/heatMap'
import { weekKey, startOfWeek, addDays, missionStatus } from '@/data/missions'
import { useUsersStore } from './users'
import { useHubStore } from './hub'
import { useMissionsStore } from './missions'
import { useExchangesStore } from './exchanges'

const STORAGE_KEY = 'notifications-v1'

// 'YYYY-MM-DD' ou 'YYYY-MM-DDTHH:mm' → Date local
function toDate(value) {
  return String(value).length <= 10 ? parseLocalDate(value) : new Date(value)
}

// "now", "12 min", "1 h", "Yesterday", "3 Dec"
export function timeAgo(value, now = new Date()) {
  const date = toDate(value)
  const minutes = Math.floor((now - date) / 60000)
  if (minutes < 1) return 'now'
  if (minutes < 60) return `${minutes} min`
  if (minutes < 24 * 60 && date.getDate() === now.getDate()) return `${Math.floor(minutes / 60)} h`
  if (localDate(date) === localDate(addDays(now, -1))) return 'Yesterday'
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(date)
}

function daysLeftInMonth(now) {
  const last = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  return last - now.getDate()
}

function votingLabel(now) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const days = Math.round((addDays(startOfWeek(now), 6) - today) / 864e5)
  if (days <= 0) return 'Voting closes tonight'
  return `Voting closes in ${days} ${days === 1 ? 'day' : 'days'}`
}

export const useNotificationsStore = defineStore('notifications', {
  state: () => ({
    // readIds[userId] = ['zone:D:2026-12', ...]
    readIds: {},
    ...load(STORAGE_KEY, {}),
    // hora atual, atualizada a cada minuto (para a lista mudar sozinha com o tempo)
    clock: Date.now(),
  }),

  getters: {
    // Lista do utilizador atual, da mais recente para a mais antiga
    list() {
      const user = useUsersStore().currentUser
      if (!user) return []
      const now = new Date(this.clock)
      const month = localDate(now).slice(0, 7)
      const hub = useHubStore()
      const missions = useMissionsStore()
      const exchanges = useExchangesStore()
      const users = useUsersStore().users
      const items = []

      // Missão a decorrer em que está inscrito e ainda não concluiu
      for (const m of missions.communityMissions) {
        if (!missions.hasJoined(m.id, user.id) || missions.hasCompleted(m.id, user.id)) continue
        if (missionStatus(m, now) !== 'ongoing') continue
        items.push({
          id: `mission:${m.id}`,
          kind: 'mission',
          title: `${m.title} is ongoing`,
          text: 'Tap Complete in your profile',
          date: m.start,
          to: { name: 'profile' },
        })
      }

      // Proposta de troca recebida
      for (const p of exchanges.exchangeProposals) {
        if (p.toUserId !== user.id || p.status !== 'pending') continue
        const from = users.find((u) => u.id === p.fromUserId)
        const offered = exchanges.exchangeItems.find((i) => i.id === p.offeredItemId)
        items.push({
          id: `swap:${p.id}`,
          kind: 'swap',
          title: `${from?.name ?? 'Someone'} sent you a swap proposal`,
          text: offered ? `In exchange for ${offered.title}` : 'Open your inbox to reply',
          date: p.createdAt,
          to: { name: 'swaps-inbox' },
        })
      }

      // Proposta de troca aceite
      for (const p of exchanges.exchangeProposals) {
        if (p.fromUserId !== user.id || p.status !== 'accepted') continue
        const acceptedBy = users.find((u) => u.id === p.toUserId)
        items.push({
          id: `swap:${p.id}`,
          kind: 'swap',
          title: `${acceptedBy?.name ?? 'Someone'} accepted your swap proposal`,
          text: 'Open your inbox to see the meeting details',
          date: p.acceptedAt,
          to: { name: 'swaps-inbox' },
        })
      }

      // Votação aberta esta semana
      if (missions.communityMissions.some((m) => m.weekProposed === weekKey(now))) {
        items.push({
          id: `vote:${weekKey(now)}`,
          kind: 'vote',
          title: votingLabel(now),
          text: 'Help choose next week’s missions',
          date: weekKey(now),
          to: { name: 'missions' },
        })
      }

      // Zonas a vermelho no mapa
      const zones = getHeatMapZones(hub.hubZones, hub.wasteRecords)
      for (const zone of zones.filter((z) => z.color === 'red')) {
        const dates = hub.monthWasteRecords.filter((r) => r.zoneId === zone.id).map((r) => r.date)
        items.push({
          id: `zone:${zone.id}:${month}`,
          kind: 'zone',
          title: `Zone ${zone.id} is critical · ${Math.round(zone.sortingRate)}%`,
          text: `${zone.name} · sorting rate below 40%`,
          date: dates.sort().at(-1) ?? localDate(now),
          to: { name: 'heat-map' },
        })
      }

      // Triagem do mês
      const myBins = hub.monthWasteRecords.filter((r) => r.userId === user.id)
      const bins = myBins.reduce((sum, r) => sum + Number(r.quantity), 0)
      const left = daysLeftInMonth(now)
      items.push({
        id: `sorting:${month}`,
        kind: 'sorting',
        title: bins ? `Monthly sorting: ${bins} ${bins === 1 ? 'bin' : 'bins'} logged` : 'Monthly sorting: log your first bin',
        text: `${left} ${left === 1 ? 'day' : 'days'} left this month`,
        date: myBins.map((r) => r.date).sort().at(-1) ?? `${month}-01`,
        to: { name: 'profile' },
      })

      const read = this.readIds[user.id] ?? []
      return items
        .map((n) => ({ ...n, unread: !read.includes(n.id) }))
        .sort((a, b) => toDate(b.date) - toDate(a.date))
    },

    unreadCount() {
      return this.list.filter((n) => n.unread).length
    },
  },

  actions: {
    startClock() {
      if (this.timer) return
      this.timer = setInterval(() => (this.clock = Date.now()), 60000)
    },

    markRead(id) {
      const userId = useUsersStore().currentUser?.id
      if (userId == null) return
      const read = this.readIds[userId] ?? []
      if (!read.includes(id)) this.readIds[userId] = [...read, id]
      this.persist()
    },

    markAllRead() {
      const userId = useUsersStore().currentUser?.id
      if (userId == null) return
      const read = new Set(this.readIds[userId] ?? [])
      this.list.forEach((n) => read.add(n.id))
      this.readIds[userId] = [...read]
      this.persist()
    },

    persist() {
      save(STORAGE_KEY, { readIds: this.readIds })
    },
  },
})
