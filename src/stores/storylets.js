// Store dos storylets: decide QUANDO a Re aparece, a QUEM, e o que acontece em cada escolha.
// Os textos e as escolhas estão em src/data/storylets.js.
//
// Como outras features disparam um storylet (ex.: Mapa de Calor, Missões):
//   import { useStoryletsStore } from '@/stores/storylets'
//   useStoryletsStore().showStorylet('S01', { zoneId: 'D', zoneName: 'Labs', sortingRate: 31 })
//
// Como ligar uma escolha do tipo 'handler' (ex.: S02 · "Sign me up"):
//   import { registerStoryletHandler } from '@/stores/storylets'
//   registerStoryletHandler('joinMission', (ctx) => missions.join(ctx.missionId))
import { defineStore } from 'pinia'
import { STORYLETS, resolveText } from '@/data/storylets'
import { load, save } from './persist'
import { localDate } from '@/data/dates'
import { useUsersStore } from './users'
import { useHubStore } from './hub'
import { FINE_RISK_THRESHOLD } from '@/data/metrics'

const STORAGE_KEY = 'storylets-v2'
const handlers = {}

export function registerStoryletHandler(name, fn) {
  handlers[name] = fn
}

const monthKey = () => localDate().slice(0, 7) // 'YYYY-MM'

/** 1560 → "1 560" (como no Figma) */
export function formatKg(value) {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}

/** Chave que diz se um storylet já foi visto, segundo a regra de frequência */
function seenKey(storylet, ctx) {
  switch (storylet.frequency) {
    case 'oncePerMonth':
      return `${storylet.id}:${monthKey()}`
    case 'oncePerDayPerZone':
      return `${storylet.id}:${localDate()}:${ctx.zoneId}`
    case 'oncePerMission':
      return `${storylet.id}:${ctx.missionId}`
    case 'oncePerBroadcast':
      return `${storylet.id}:${ctx.broadcastId}`
    case 'oncePerUser':
    default:
      return storylet.id
  }
}

function matchesAudience(storylet, user) {
  if (!user) return false
  if (storylet.audience === 'all') return true
  return storylet.audience === (user.role === 'admin' ? 'manager' : 'collaborator')
}

export const useStoryletsStore = defineStore('storylets', {
  state: () => ({
    // seenStorylets[userId] = ['S06:2026-12', 'S05', ...]  (Guia de programação · stores)
    seenStorylets: {},
    // mensagens que o gestor enviou a todos (S04 e S06 · opção 1)
    broadcasts: [],
    // registo das escolhas feitas (útil para métricas/relatório)
    history: [],
    ...load(STORAGE_KEY, {}),
    activeStorylet: null, // { storylet, ctx, key } — só um de cada vez
    queue: [],
  }),

  getters: {
    activeView(state) {
      if (!state.activeStorylet) return null
      const { storylet, ctx } = state.activeStorylet
      return {
        id: storylet.id,
        layout: storylet.layout || 'dialog',
        medallion: storylet.medallion,
        medallionText: resolveText(storylet.medallionText, ctx),
        eyebrow: resolveText(storylet.eyebrow, ctx),
        title: resolveText(storylet.title, ctx),
        message: resolveText(storylet.message, ctx),
        details: resolveText(storylet.details, ctx),
        choices: storylet.choices.map((c) => ({
          id: c.id,
          label: resolveText(c.label, ctx),
          primary: !!c.primary,
        })),
      }
    },
  },

  actions: {
    userId() {
      return useUsersStore().currentUser?.id ?? null
    },

    hasSeen(storyletId, ctx = {}) {
      const storylet = STORYLETS[storyletId]
      const list = this.seenStorylets[this.userId()] || []
      return list.includes(seenKey(storylet, ctx))
    },

    /** Pode este storylet aparecer agora ao utilizador atual? */
    canShow(storyletId, ctx = {}) {
      const storylet = STORYLETS[storyletId]
      if (!storylet) return false
      if (!matchesAudience(storylet, useUsersStore().currentUser)) return false
      const key = seenKey(storylet, ctx)
      const queued = [this.activeStorylet, ...this.queue].some((item) => item?.key === key)
      return !queued && !this.hasSeen(storyletId, ctx)
    },

    /** Mostra um storylet (ou põe-no na fila, se já houver um aberto). Devolve true se entrou. */
    showStorylet(storyletId, ctx = {}) {
      if (!this.canShow(storyletId, ctx)) return false
      const storylet = STORYLETS[storyletId]
      const item = { storylet, ctx, key: seenKey(storylet, ctx) }
      if (this.activeStorylet) this.queue.push(item)
      else this.activeStorylet = item
      return true
    },

    markSeen(key) {
      const id = this.userId()
      if (id == null) return
      const list = this.seenStorylets[id] || []
      if (!list.includes(key)) this.seenStorylets[id] = [...list, key]
    },

    next() {
      this.activeStorylet = this.queue.shift() || null
    },

    /** Fecha o storylet aberto sem escolha (fica por ver, volta a aparecer) e passa ao seguinte */
    closeStorylet() {
      this.next()
    },

    /** O utilizador carregou numa das escolhas */
    async choose(choiceId) {
      if (!this.activeStorylet) return
      const { storylet, ctx, key } = this.activeStorylet
      const choice = storylet.choices.find((c) => c.id === choiceId)
      if (!choice) return
      this.next()
      await this.runChoice(storylet, ctx, key, choice)
    },

    /** Escolha feita num storylet que aparece dentro da página (S05, layout 'banner') */
    async chooseInline(storyletId, choiceId, ctx = {}) {
      const storylet = STORYLETS[storyletId]
      const choice = storylet?.choices.find((c) => c.id === choiceId)
      if (!choice) return
      await this.runChoice(storylet, ctx, seenKey(storylet, ctx), choice)
    },

    async runChoice(storylet, ctx, key, choice) {
      this.markSeen(key)
      this.history.push({ userId: this.userId(), storylet: storylet.id, choice: choice.id, date: localDate() })
      this.persist()

      const action = choice.action || { type: 'close' }
      if (action.type === 'broadcast') {
        this.broadcast(action.storylet, ctx)
      } else if (action.type === 'handler') {
        handlers[action.name]?.(ctx)
      } else if (action.type === 'navigate') {
        // import dinâmico para evitar dependência circular router ↔ stores
        const { default: router } = await import('@/router')
        // Rotas de colegas ainda por fazer (missions, map): só fecha o pop-up
        if (router.hasRoute(action.to)) {
          const query = typeof action.query === 'function' ? action.query(ctx) : action.query
          router.push({ name: action.to, query })
        }
      }
    },

    /** O gestor envia a mensagem da Re para todos os colaboradores */
    broadcast(storyletId, ctx = {}) {
      const hub = useHubStore()
      this.broadcasts.push({
        id: `${storyletId}-${Date.now()}`,
        storylet: storyletId,
        date: localDate(),
        ctx: { ...ctx, diversionRate: Math.round(hub.diversionRate), occupancy: Math.round(hub.landfillOccupancy) },
      })
      this.persist()
    },

    /** Verifica os gatilhos automáticos. Chamado no App.vue ao mudar de página ou de dados. */
    checkTriggers() {
      const users = useUsersStore()
      const user = users.currentUser
      if (!user) return
      const hub = useHubStore()

      if (users.isUserAdmin) {
        // S07 · primeiro acesso do gestor no mês
        this.showStorylet('S07', {
          monthName: new Date().toLocaleString('en-GB', { month: 'long' }),
        })
        // S06 · aterro a ≥ 75% da capacidade mensal
        if (hub.landfillOccupancy >= FINE_RISK_THRESHOLD) {
          this.showStorylet('S06', {
            occupancy: Math.round(hub.landfillOccupancy),
            landfillKgLabel: formatKg(hub.landfillKg),
            capacityLabel: formatKg(hub.hubConfig.landfillCapacity),
          })
        }
        // S04 · meta de desvio do mês atingida
        if (hub.diversionGoalReached) this.showStorylet('S04')
      } else {
        // Mensagens do gestor (S04/S06 partilhados) deste mês
        this.broadcasts
          .filter((b) => b.date.slice(0, 7) === monthKey())
          .forEach((b) => this.showStorylet(b.storylet, { ...b.ctx, broadcastId: b.id }))
      }
    },

    /** Ao sair da conta, fecha o que estiver aberto */
    reset() {
      this.activeStorylet = null
      this.queue = []
    },

    persist() {
      save(STORAGE_KEY, { seenStorylets: this.seenStorylets, broadcasts: this.broadcasts, history: this.history })
    },
  },
})
