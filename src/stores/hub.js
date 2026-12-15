import { defineStore } from 'pinia'
import { load, save } from './persist'

// Dados iniciais do hub (frame "Manager onboarding" no Figma)
// kg de CO₂e por cada kg de resíduos que vai para aterro.
// Valor ilustrativo para o protótipo (1 420 kg × 0.45 ≈ 0.64 t, como no Figma).
export const LANDFILL_CO2_FACTOR = 0.45

const defaultHub = {
  name: 'Lisbon Green Hub',
  collaboratorPin: '123456', // PIN partilhado com os colaboradores
  managerPin: '654321', // PIN privado do gestor
  setupComplete: false,
  hubConfig: {
    monthlyBudget: 12400,
    landfillCapacity: 2000,
    diversionGoal: 70,
    rankingReward: '',
  },
  startups: [
    { id: 1, name: 'GreenLoop', description: 'Circular packaging' },
    { id: 2, name: 'Solaria', description: 'Solar micro-grids' },
    { id: 3, name: 'Bytewise', description: 'Data tools for SMEs' },
    { id: 4, name: 'NeuroLeaf', description: 'Plant-based biotech' },
    { id: 5, name: 'AquaPure', description: 'Water filtration' },
    { id: 6, name: 'Kinetik', description: 'Energy-harvesting floors' },
    { id: 7, name: 'ReThread', description: 'Textile upcycling' },
    { id: 8, name: 'Moss&Co', description: 'Urban green walls' },
  ],
  hubZones: [
    { id: 'A', name: 'Reception' },
    { id: 'B', name: 'Cafeteria' },
    { id: 'C', name: 'North Offices' },
    { id: 'D', name: 'Labs' },
    { id: 'E', name: 'Parking' },
    { id: 'F', name: 'Garden' },
    { id: 'G', name: 'Loading Dock' },
  ],
  operationalExpenses: [
    { id: 1, description: 'Waste collection service', date: '2026-11-03', amount: 2400 },
    { id: 2, description: 'Recycling bins (x12)', date: '2026-11-05', amount: 1150 },
    { id: 3, description: 'Bin maintenance', date: '2026-11-10', amount: 600 },
  ],
  // Números do mês (fixos no hub fictício) — cartão "This month at a glance"
  monthStats: {
    landfillKg: 1420, // resíduos que já foram para aterro este mês
    diversionRate: 64, // % de resíduos desviados do aterro
  },
  fineRiskThreshold: 75, // % de ocupação do aterro a partir da qual há risco de coima
  badges: [{ id: 1, name: 'Landfill Guardians', description: 'The hub reached its monthly diversion goal.' }],
  wasteRecords: [],
  startupRanking: [],
}

export const EXPENSE_OPTIONS = [
  'Waste collection service',
  'Recycling bins',
  'Bin maintenance',
  'Hardware repair',
  'Other expenses',
]

export const useHubStore = defineStore('hub', {
  // Junta os dados guardados aos iniciais, para campos novos aparecerem mesmo com dados antigos no browser
  state: () => ({ ...structuredClone(defaultHub), ...load('hub', {}) }),
  getters: {
    getHubConfig: (state) => state.hubConfig,
    getHubZones: (state) => state.hubZones,
    getOperationalExpenses: (state) => state.operationalExpenses,
    getWasteRecords: (state) => state.wasteRecords,
    getStartupRanking: (state) => state.startupRanking,
    getStartups: (state) => state.startups,
    totalExpenses: (state) => state.operationalExpenses.reduce((sum, e) => sum + Number(e.amount), 0),
    landfillOccupancy: (state) =>
      Math.round((state.monthStats.landfillKg / state.hubConfig.landfillCapacity) * 100),
    budgetLeft(state) {
      return state.hubConfig.monthlyBudget - this.totalExpenses
    },
    // Pegada de carbono calculada a partir dos kg que foram para aterro (em toneladas)
    carbonTonnes: (state) => (state.monthStats.landfillKg * LANDFILL_CO2_FACTOR) / 1000,
    diversionGoalReached: (state) => state.monthStats.diversionRate >= state.hubConfig.diversionGoal,
  },
  actions: {
    addStartup({ name, description }) {
      const id = Math.max(0, ...this.startups.map((s) => s.id)) + 1
      this.startups.push({ id, name: name.trim(), description: description.trim() })
      this.persist()
    },
    updateStartup(id, changes) {
      const startup = this.startups.find((s) => s.id === id)
      if (startup) Object.assign(startup, changes)
      this.persist()
    },
    addExpense({ amount, description }) {
      const id = Math.max(0, ...this.operationalExpenses.map((e) => e.id)) + 1
      this.operationalExpenses.push({
        id,
        description,
        amount: Number(amount),
        date: new Date().toISOString().slice(0, 10),
      })
      this.persist()
    },
    /** "Save & exit" do onboarding */
    saveSetup({ hubConfig, hubZones }) {
      this.hubConfig = { ...hubConfig }
      this.hubZones = hubZones.map((z) => ({ ...z }))
      this.setupComplete = true
      this.persist()
    },
    persist() {
      save('hub', this.$state)
    },
  },
})
