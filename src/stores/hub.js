import { defineStore } from 'pinia'
import { load, save } from './persist'
import {
  kgByType,
  divertedKg,
  totalKg,
  diversionRate,
  landfillOccupancy,
  landfillMarginKg,
  landfillStatus,
  carbonFootprintTonnes,
  mitigatedEmissionsTonnes,
  budgetLeft,
  expensesByCategory,
  wasteWeightKg,
} from '@/data/metrics'

// Chave do localStorage. Mudar a versão apaga os dados antigos guardados no browser.
const STORAGE_KEY = 'hub-v2'

// Dados iniciais do hub fictício (Lisbon Green Hub).
// Os registos de contentores e despesas de exemplo dão os números do Figma:
// aterro 71%, desvio 64%, carbono 0.64 t, €7,850 gastos de €12,400.
const defaultHub = {
  name: 'Lisbon Green Hub',
  collaboratorPin: '123456', // PIN partilhado com os colaboradores
  managerPin: '654321', // PIN privado do gestor
  setupComplete: false,
  hubConfig: {
    monthlyBudget: 12400, // Budget financeiro (€)
    landfillCapacity: 2000, // Quota máxima mensal do aterro (kg)
    diversionGoal: 70, // Meta mensal de taxa de desvio (%)
    population: 119, // População total do hub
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
  // Registos de contentores esvaziados: { type, capacity (L), quantity, zoneId, userId, date }
  // O peso é calculado: densidade × capacidade × quantidade (ver src/data/metrics.js)
  wasteRecords: [
    { id: 1, type: 'general', capacity: 1100, quantity: 6, zoneId: 'C', userId: 1, date: '2026-12-02' },
    { id: 2, type: 'general', capacity: 240, quantity: 2, zoneId: 'B', userId: 1, date: '2026-12-04' },
    { id: 3, type: 'organic', capacity: 1100, quantity: 2, zoneId: 'B', userId: 1, date: '2026-12-05' },
    { id: 4, type: 'glass', capacity: 1100, quantity: 1, zoneId: 'B', userId: 1, date: '2026-12-07' },
    { id: 5, type: 'glass', capacity: 240, quantity: 2, zoneId: 'A', userId: 1, date: '2026-12-08' },
    { id: 6, type: 'paper', capacity: 1100, quantity: 3, zoneId: 'C', userId: 1, date: '2026-12-09' },
    { id: 7, type: 'plastic', capacity: 240, quantity: 3, zoneId: 'D', userId: 1, date: '2026-12-10' },
  ],
  // Despesas: { category, description, amount (€), date }
  operationalExpenses: [
    { id: 1, category: 'Waste management and collection', description: 'Waste collection service', amount: 2400, date: '2026-12-03' },
    { id: 2, category: 'Materials and equipment', description: 'Recycling bins (x12)', amount: 1150, date: '2026-12-05' },
    { id: 3, category: 'Materials and equipment', description: 'Bin maintenance', amount: 600, date: '2026-12-10' },
    { id: 4, category: 'Events and campaigns', description: 'Zero-waste week campaign', amount: 1500, date: '2026-12-11' },
    { id: 5, category: 'Waste management and collection', description: 'Municipal waste invoice', amount: 2200, date: '2026-12-12' },
  ],
  badges: [{ id: 1, name: 'Landfill Guardians', description: 'The hub reached its monthly diversion goal.' }],
  startupRanking: [],
}

export const useHubStore = defineStore('hub', {
  // Junta os dados guardados aos iniciais, para campos novos aparecerem mesmo com dados antigos no browser
  state: () => ({ ...structuredClone(defaultHub), ...load(STORAGE_KEY, {}) }),
  getters: {
    getHubConfig: (state) => state.hubConfig,
    getHubZones: (state) => state.hubZones,
    getOperationalExpenses: (state) => state.operationalExpenses,
    getWasteRecords: (state) => state.wasteRecords,
    getStartupRanking: (state) => state.startupRanking,
    getStartups: (state) => state.startups,

    // ---------- Resíduos ----------
    wasteKg: (state) => kgByType(state.wasteRecords), // { general, paper, plastic, glass, organic }
    divertedKg() {
      return divertedKg(this.wasteKg)
    },
    totalWasteKg() {
      return totalKg(this.wasteKg)
    },
    diversionRate() {
      return diversionRate(this.wasteKg)
    },
    diversionGoalReached(state) {
      return this.diversionRate >= state.hubConfig.diversionGoal
    },

    // ---------- Aterro (A = kg de indiferenciado, Q = quota máxima) ----------
    landfillKg() {
      return this.wasteKg.general
    },
    landfillOccupancy(state) {
      return landfillOccupancy(this.landfillKg, state.hubConfig.landfillCapacity)
    },
    landfillMarginKg(state) {
      return landfillMarginKg(this.landfillKg, state.hubConfig.landfillCapacity)
    },
    landfillStatus() {
      return landfillStatus(this.landfillOccupancy)
    },

    // ---------- Carbono ----------
    carbonTonnes() {
      return carbonFootprintTonnes(this.landfillKg)
    },
    // Recebe o nº de artigos trocados (store das Trocas) — ex.: hub.mitigatedTonnes(5)
    mitigatedTonnes() {
      return (swappedItems = 0) => mitigatedEmissionsTonnes(this.wasteKg, swappedItems)
    },

    // ---------- Orçamento ----------
    totalExpenses: (state) => state.operationalExpenses.reduce((sum, e) => sum + Number(e.amount), 0),
    budgetLeft: (state) => budgetLeft(state.hubConfig.monthlyBudget, state.operationalExpenses),
    expensesByCategory: (state) => expensesByCategory(state.operationalExpenses),
  },
  actions: {
    /** Registo de contentores esvaziados (usado no Mapa: "Log a sorted bin") */
    addWasteRecord({ type, capacity, quantity, zoneId, userId }) {
      const id = Math.max(0, ...this.wasteRecords.map((r) => r.id)) + 1
      const record = {
        id,
        type,
        capacity: Number(capacity),
        quantity: Number(quantity),
        zoneId,
        userId,
        date: new Date().toISOString().slice(0, 10),
      }
      this.wasteRecords.push(record)
      this.persist()
      return { ...record, weightKg: wasteWeightKg(record) }
    },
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
    addExpense({ amount, category, description, date }) {
      const id = Math.max(0, ...this.operationalExpenses.map((e) => e.id)) + 1
      this.operationalExpenses.push({
        id,
        category,
        description: description || category,
        amount: Number(amount),
        date: date || new Date().toISOString().slice(0, 10),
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
      save(STORAGE_KEY, this.$state)
    },
  },
})
