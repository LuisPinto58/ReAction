// Guarda as propostas, os votos, as inscrições e as conclusões. Os estados (Scheduled, Ongoing, Closed)
// NÃO se guardam: são calculados a partir da hora atual (missionStatus)
import { defineStore } from 'pinia'
import { load, save } from './persist'
import { localDate } from '@/data/dates'
import { individualParticipationRate } from '@/data/metrics'
import {
  TOP_MISSIONS,
  MISSION_DURATION_HOURS,
  addDays,
  addHours,
  startOfWeek,
  weekKey,
  isInNextWeek,
  missionStatus,
  sortByVotes,
  generateMissionCode,
  toLocalDateTime,
} from '@/data/missions'
import { useUsersStore } from './users'
import { useHubStore } from './hub'
import { useStoryletsStore, registerStoryletHandler } from './storylets'

const STORAGE_KEY = 'missions-v1'

//botão "Sign me up": inscreve o utilizador atual na missão do pop-up
registerStoryletHandler('joinMission', (ctx) => {
  const user = useUsersStore().currentUser
  if (user) useMissionsStore().joinMission(ctx.missionId, user.id)
})

function buildSeed(now = new Date()) {
  const thisMonday = startOfWeek(now)
  const at = (monday, dayOffset, time) => `${localDate(addDays(monday, dayOffset))}T${time}`
  const weekOf = (offsetWeeks) => weekKey(addDays(thisMonday, offsetWeeks * 7))
  const mondayOf = (offsetWeeks) => addDays(thisMonday, offsetWeeks * 7)

  const mission = (id, data) => ({
    id,
    description: '',
    photo: null,
    zoneId: null,
    authorId: null,
    selected: false,
    code: null,
    createdAt: toLocalDateTime(now),
    ...data,
  })

  const communityMissions = [
    // Missões de semanas anteriores (dão "Completed" e "Not completed" no Perfil do utilizador 1)
    mission(1, {
      title: 'Seed swap morning', maxPeople: 15, zoneId: 'F',
      start: at(mondayOf(-2), 2, '10:00'), end: at(mondayOf(-2), 2, '12:00'),
      weekProposed: weekOf(-3), selected: true, code: '3391', demoAuthor: { name: 'Marta', startupId: 8 },
    }),
    mission(2, {
      title: 'Coffee grounds collection', maxPeople: 10, zoneId: 'B',
      start: at(mondayOf(-2), 4, '16:00'), end: at(mondayOf(-2), 4, '18:00'),
      weekProposed: weekOf(-3), selected: true, code: '5120', demoAuthor: { name: 'Rui', startupId: 2 },
    }),
    mission(3, {
      title: 'Office plant rescue', maxPeople: 12, zoneId: 'C',
      start: at(mondayOf(-1), 1, '12:30'), end: at(mondayOf(-1), 1, '14:30'),
      weekProposed: weekOf(-2), selected: true, code: '7754', demoAuthor: { name: 'Inês', startupId: 3 },
    }),

    // Top 3 desta semana
    mission(4, {
      title: 'Bike-to-work week', maxPeople: 30, zoneId: 'E',
      description: 'Leave the car at home and ride to the hub all week.',
      start: at(thisMonday, 0, '08:00'), end: at(thisMonday, 4, '18:00'),
      weekProposed: weekOf(-1), selected: true, code: '2650', demoAuthor: { name: 'Tiago', startupId: 6 },
    }),
    mission(5, {
      title: 'Cafeteria zero-waste lunch', maxPeople: 15, zoneId: 'B',
      description: 'Bring your own container and sort every leftover.',
      start: at(thisMonday, 4, '12:30'), end: at(thisMonday, 4, '14:30'),
      weekProposed: weekOf(-1), selected: true, code: '4827', authorId: 1, // proposta pelo utilizador 1
    }),
    mission(6, {
      title: 'E-waste drop-off', maxPeople: 20, zoneId: 'G',
      description: 'Bring old cables, chargers and phones for certified recycling.',
      start: at(thisMonday, 3, '09:00'), end: at(thisMonday, 3, '12:00'),
      weekProposed: weekOf(-1), selected: true, code: '9013', demoAuthor: { name: 'João', startupId: 4 },
    }),

    // Propostas em votação esta semana
    mission(7, {
      title: 'Plastic-free Friday', maxPeople: 20, zoneId: null,
      start: at(mondayOf(1), 4, '00:00'), end: at(mondayOf(1), 4, '23:59'),
      weekProposed: weekOf(0), demoAuthor: { name: 'Rui', startupId: 2 },
    }),
    mission(8, {
      title: 'Garden composting workshop', maxPeople: 12, zoneId: 'F',
      start: at(mondayOf(1), 0, '16:00'), end: at(mondayOf(1), 0, '18:00'),
      weekProposed: weekOf(0), demoAuthor: { name: 'Marta', startupId: 8 },
    }),
    mission(9, {
      title: 'Car-free commute challenge', maxPeople: 30, zoneId: 'E',
      start: at(mondayOf(1), 0, '08:00'), end: at(mondayOf(1), 4, '18:00'),
      weekProposed: weekOf(0), demoAuthor: { name: 'Tiago', startupId: 6 },
    }),
    mission(10, {
      title: 'Repair café for electronics', maxPeople: 10, zoneId: 'B',
      start: at(mondayOf(1), 2, '17:30'), end: at(mondayOf(1), 2, '19:30'),
      weekProposed: weekOf(0), demoAuthor: { name: 'Inês', startupId: 3 },
    }),
    mission(11, {
      title: 'Lab glassware sorting sprint', maxPeople: 8, zoneId: 'D',
      start: at(mondayOf(1), 3, '10:00'), end: at(mondayOf(1), 3, '12:00'),
      weekProposed: weekOf(0), demoAuthor: { name: 'João', startupId: 4 },
    }),
  ]

  // Votos de colaboradores fictícios (ids a partir de 1000) para chegar aos números do Figma
  const missionVotes = []
  let fakeUser = 1000
  const addVotes = (missionId, total, includesUser1 = false) => {
    if (includesUser1) missionVotes.push({ missionId, userId: 1 })
    for (let i = includesUser1 ? 1 : 0; i < total; i++) missionVotes.push({ missionId, userId: fakeUser++ })
  }
  addVotes(1, 22); addVotes(2, 18); addVotes(3, 15)
  addVotes(4, 40); addVotes(5, 35); addVotes(6, 28)
  addVotes(7, 42, true); addVotes(8, 37); addVotes(9, 31, true); addVotes(10, 24); addVotes(11, 19)

  // Inscrições: 6/30, 8/15 e 5/20 no top 3 (o utilizador 1 está nas duas primeiras: "Joined 2 of 3")
  const missionParticipations = []
  const addJoins = (missionId, total, userIds = []) => {
    userIds.forEach((userId) => missionParticipations.push({ missionId, userId, joinedAt: toLocalDateTime(now) }))
    for (let i = userIds.length; i < total; i++) {
      missionParticipations.push({ missionId, userId: fakeUser++, joinedAt: toLocalDateTime(now) })
    }
  }
  addJoins(1, 9, [1]); addJoins(2, 7, [1]); addJoins(3, 6, [1])
  addJoins(4, 6, [1]); addJoins(5, 8, [1]); addJoins(6, 5)

  // Conclusões do utilizador 1 (missões 1 e 2). A missão 3 encerrou sem código → "Not completed".
  const missionCompletions = [
    { missionId: 1, userId: 1, completedAt: at(mondayOf(-2), 2, '11:40') },
    { missionId: 2, userId: 1, completedAt: at(mondayOf(-2), 4, '17:15') },
  ]

  return { communityMissions, missionVotes, missionParticipations, missionCompletions }
}

function initialState() {
  const saved = load(STORAGE_KEY, null)
  if (saved) return saved
  const seed = buildSeed()
  save(STORAGE_KEY, seed) // fixa as datas de exemplo no primeiro acesso
  return seed
}

export const useMissionsStore = defineStore('missions', {
  state: () => initialState(),

  getters: {
    getCommunityMissions: (state) => state.communityMissions,
    getMissionVotes: (state) => state.missionVotes,
    getMissionParticipations: (state) => state.missionParticipations,
    getMissionCompletions: (state) => state.missionCompletions,

    getMissionById: (state) => (missionId) => state.communityMissions.find((m) => m.id === missionId),

    // ---------- Votos e inscrições ----------
    votesCount: (state) => (missionId) => state.missionVotes.filter((v) => v.missionId === missionId).length,
    hasVoted: (state) => (missionId, userId) =>
      state.missionVotes.some((v) => v.missionId === missionId && v.userId === userId),
    spotsTaken: (state) => (missionId) => state.missionParticipations.filter((p) => p.missionId === missionId).length,
    hasJoined: (state) => (missionId, userId) =>
      state.missionParticipations.some((p) => p.missionId === missionId && p.userId === userId),
    hasCompleted: (state) => (missionId, userId) =>
      state.missionCompletions.some((c) => c.missionId === missionId && c.userId === userId),

    // ---------- Listas da página ----------
    /** Propostas da semana atual, ordenadas pelos votos (Live results) */
    votingMissions() {
      return (now = new Date()) =>
        sortByVotes(
          this.communityMissions.filter((m) => m.weekProposed === weekKey(now)),
          this.votesCount,
        )
    },
    /** Top 3 que se realiza esta semana (escolhido na votação da semana passada) */
    topThree() {
      return (now = new Date()) => {
        const lastWeek = weekKey(addDays(now, -7))
        return sortByVotes(
          this.communityMissions.filter((m) => m.selected && m.weekProposed === lastWeek),
          this.votesCount,
        ).slice(0, TOP_MISSIONS)
      }
    },

    // ---------- Estados ----------
    /** Estado da missão (guia: é um getter, calculado pela hora): 'scheduled' | 'ongoing' | 'closed' */
    missionStatus() {
      return (missionId, now = new Date()) => {
        const mission = this.getMissionById(missionId)
        return mission ? missionStatus(mission, now) : null
      }
    },
    /** Estado do participante (para o "My missions" do Perfil): 'signed_up' | 'completed' | 'not_completed' | null */
    participantStatus() {
      return (missionId, userId, now = new Date()) => {
        if (this.hasCompleted(missionId, userId)) return 'completed'
        if (!this.hasJoined(missionId, userId)) return null
        return this.missionStatus(missionId, now) === 'closed' ? 'not_completed' : 'signed_up'
      }
    },

    // ---------- Contagens para a participação (módulo 5 · Contagem única e módulo 6) ----------
    /** Missões concluídas no mês = top 3 concluídas no mês + 1 se registou um contentor na Triagem */
    missionsDoneThisMonth() {
      return (userId, now = new Date()) => {
        const month = localDate(now).slice(0, 7)
        const missions = this.missionCompletions.filter(
          (c) => c.userId === userId && c.completedAt.slice(0, 7) === month,
        ).length
        const sorted = useHubStore().wasteRecords.some((r) => r.userId === userId && r.date.slice(0, 7) === month)
        return missions + (sorted ? 1 : 0)
      }
    },
    /** "Missions done" desde a entrada no hub (a Triagem conta 1 por mês). Dá o badge Mission Enthusiast aos 3. */
    missionsDoneTotal() {
      return (userId) => {
        const missions = this.missionCompletions.filter((c) => c.userId === userId).length
        const sortingMonths = new Set(
          useHubStore()
            .wasteRecords.filter((r) => r.userId === userId)
            .map((r) => r.date.slice(0, 7)),
        )
        return missions + sortingMonths.size
      }
    },

    // ---------- Propostas ----------
    /** Tem o badge «Mission Enthusiast»? (3 missões concluídas; como o total nunca desce, o badge é permanente) */
    hasMissionEnthusiast() {
      return (userId) => this.missionsDoneTotal(userId) >= 3
    },
    /** Pode propor? Gestor, ou colaborador com o badge */
    canPropose() {
      return (user) => !!user && (user.role === 'admin' || this.hasMissionEnthusiast(user.id))
    },
    /** Já fez a proposta desta semana? (1 por pessoa por semana, também para o gestor) */
    hasProposedThisWeek: (state) => (userId, now = new Date()) =>
      state.communityMissions.some((m) => m.authorId === userId && m.weekProposed === weekKey(now)),
  },

  actions: {
    /**
     * Fecho da votação (domingo às 23:59). Não há servidor para o fazer à hora certa,
     * por isso a página chama esta ação ao abrir: as semanas já terminadas que ainda não têm
     * top 3 ficam com as 3 mais votadas como selected: true e um código de 4 dígitos.
     */
    closeVoting(now = new Date()) {
      const currentWeek = weekKey(now)
      const pastWeeks = new Set(
        this.communityMissions.filter((m) => m.weekProposed < currentWeek).map((m) => m.weekProposed),
      )
      let changed = false
      for (const week of pastWeeks) {
        const proposals = this.communityMissions.filter((m) => m.weekProposed === week)
        if (proposals.some((m) => m.selected)) continue // esta semana já foi fechada
        const codes = this.communityMissions.map((m) => m.code).filter(Boolean)
        for (const mission of sortByVotes(proposals, this.votesCount).slice(0, TOP_MISSIONS)) {
          mission.selected = true
          mission.code = generateMissionCode(codes)
          codes.push(mission.code)
          changed = true
        }
      }
      if (changed) this.persist()
    },

    /**
     * Propor uma missão (formulário "Propose a mission").
     * Devolve { ok: true, mission } ou { ok: false, errors: { campo: mensagem } }.
     */
    createMission({ title, description, photo, maxPeople, start, zoneId }, now = new Date()) {
      const user = useUsersStore().currentUser
      const errors = {}

      if (!this.canPropose(user)) errors.form = 'You need the Mission Enthusiast badge to propose a mission.'
      else if (this.hasProposedThisWeek(user.id, now)) errors.form = 'You’ve already proposed a mission this week.'

      if (!title?.trim()) errors.title = 'Give your mission a name.'
      if (!description?.trim()) errors.description = 'Tell people what they will do.'
      if (!Number(maxPeople) || Number(maxPeople) < 2) errors.maxPeople = 'Choose how many people can join.'
      if (!start) errors.start = 'Pick a slot.'
      else if (!isInNextWeek(start, now)) errors.start = 'The mission must take place next week.'
      if (zoneId === undefined || zoneId === '') errors.zoneId = 'Choose a zone.'

      if (Object.keys(errors).length) return { ok: false, errors }

      const mission = {
        id: Math.max(0, ...this.communityMissions.map((m) => m.id)) + 1,
        title: title.trim(),
        description: description.trim(),
        photo: photo || null,
        maxPeople: Number(maxPeople),
        start,
        end: addHours(start, MISSION_DURATION_HOURS),
        zoneId: zoneId || null, // null = Whole hub
        authorId: user.id,
        weekProposed: weekKey(now),
        selected: false,
        code: null,
        createdAt: toLocalDateTime(now),
      }
      this.communityMissions.push(mission)
      this.persist()
      return { ok: true, mission }
    },

    /** Votar: 1 voto por pessoa em cada proposta, e só nas propostas da semana atual */
    voteMission(missionId, userId, now = new Date()) {
      const mission = this.getMissionById(missionId)
      if (!mission || mission.weekProposed !== weekKey(now)) return false
      if (this.hasVoted(missionId, userId)) return false
      this.missionVotes.push({ missionId, userId })
      this.persist()
      return true
    },

    /** Inscrever: só no top 3, com vagas e antes de a missão encerrar. Não conta como participação. */
    joinMission(missionId, userId, now = new Date()) {
      const mission = this.getMissionById(missionId)
      if (!mission?.selected) return false
      if (missionStatus(mission, now) === 'closed') return false
      if (this.hasJoined(missionId, userId)) return false
      if (this.spotsTaken(missionId) >= mission.maxPeople) return false
      this.missionParticipations.push({ missionId, userId, joinedAt: toLocalDateTime(now) })
      this.persist()
      return true
    },

    /**
     * Concluir com o código (botão Complete no Perfil → modal "Mission code").
     * Devolve { ok: true, doneThisMonth, rate } para o modal "Mission completed!",
     * ou { ok: false, message } para o estado "Mission code · Wrong code".
     */
    completeMission(missionId, code, now = new Date()) {
      const user = useUsersStore().currentUser
      const mission = this.getMissionById(missionId)
      if (!user || !mission) return { ok: false, message: 'Mission not found.' }
      if (!this.hasJoined(missionId, user.id)) return { ok: false, message: 'Join this mission first.' }
      if (this.hasCompleted(missionId, user.id)) return { ok: false, message: 'You’ve already completed this mission.' }
      if (missionStatus(mission, now) !== 'ongoing') {
        return { ok: false, message: 'You can only complete a mission while it’s ongoing.' }
      }
      if (String(code).trim() !== mission.code) {
        return { ok: false, message: 'This code doesn’t match. Check it with the mission author.' }
      }

      this.missionCompletions.push({ missionId, userId: user.id, completedAt: toLocalDateTime(now) })
      this.persist()

      // S03 · ao chegar às 3 missões concluídas, a Re anuncia o badge Mission Enthusiast
      if (this.missionsDoneTotal(user.id) === 3) useStoryletsStore().showStorylet('S03')

      const doneThisMonth = this.missionsDoneThisMonth(user.id, now)
      return { ok: true, doneThisMonth, rate: Math.round(individualParticipationRate(doneThisMonth)) }
    },

    persist() {
      save(STORAGE_KEY, {
        communityMissions: this.communityMissions,
        missionVotes: this.missionVotes,
        missionParticipations: this.missionParticipations,
        missionCompletions: this.missionCompletions,
      })
    },
  },
})
