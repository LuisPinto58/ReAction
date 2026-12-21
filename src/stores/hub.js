import { defineStore } from 'pinia'
import { load, save } from './persist'
import { localDate } from '@/data/dates'
import {
  kgByType,
  divertedKg,
  totalKg,
  diversionRate,
  landfillOccupancy,
  landfillMarginKg,
  landfillStatus,
  carbonFootprintTonnes,
  budgetLeft,
  budgetStatus,
  wasteWeightKg,
  isThisMonth,
} from '@/data/metrics'

// Chave do localStorage. Mudar a versão apaga os dados antigos guardados no browser.
const STORAGE_KEY = 'hub-v3'

// Dia `day` do mês atual em formato ISO (ex.: 2026-12-05). Os dados de exemplo usam o mês atual,
// porque os indicadores só contam os registos deste mês (Guia, módulo 11).
const thisMonth = (day) => `${localDate().slice(0, 7)}-${String(day).padStart(2, '0')}`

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
  // Registos de contentores: { type ('recyclable' | 'general'), capacity (L), quantity, zoneId, userId, date }
  // O peso é calculado: densidade × capacidade × quantidade (ver src/data/metrics.js)
  wasteRecords: [
    { id: 1, type: 'general', capacity: 240, quantity: 15, zoneId: 'C', userId: 1, date: thisMonth(2) },
    { id: 2, type: 'general', capacity: 240, quantity: 10, zoneId: 'B', userId: 1, date: thisMonth(4) },
    { id: 3, type: 'general', capacity: 240, quantity: 4, zoneId: 'E', userId: 1, date: thisMonth(5) },
    { id: 4, type: 'general', capacity: 120, quantity: 1, zoneId: 'D', userId: 1, date: thisMonth(6) },
    { id: 5, type: 'recyclable', capacity: 240, quantity: 20, zoneId: 'B', userId: 1, date: thisMonth(7) },
    { id: 6, type: 'recyclable', capacity: 240, quantity: 20, zoneId: 'C', userId: 1, date: thisMonth(8) },
    { id: 7, type: 'recyclable', capacity: 240, quantity: 10, zoneId: 'A', userId: 1, date: thisMonth(9) },
    { id: 8, type: 'recyclable', capacity: 240, quantity: 8, zoneId: 'D', userId: 1, date: thisMonth(10) },
    { id: 9, type: 'recyclable', capacity: 60, quantity: 6, zoneId: 'B', userId: 1, date: thisMonth(11) },
  ],
  // Despesas: { amount (€), description, date }
  operationalExpenses: [
    { id: 1, description: 'Waste collection service', amount: 2400, date: thisMonth(3) },
    { id: 2, description: 'Recycling bins (x12)', amount: 1150, date: thisMonth(5) },
    { id: 3, description: 'Bin maintenance', amount: 600, date: thisMonth(10) },
    { id: 4, description: 'Zero-waste week campaign', amount: 1500, date: thisMonth(11) },
    { id: 5, description: 'Municipal waste invoice', amount: 2200, date: thisMonth(12) },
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

    // ---------- Só os registos do mês atual (Guia, módulo 11) ----------
    monthWasteRecords: (state) => state.wasteRecords.filter((r) => isThisMonth(r.date)),
    monthExpenses: (state) => state.operationalExpenses.filter((e) => isThisMonth(e.date)),

    // ---------- Resíduos ----------
    wasteKg() {
      return kgByType(this.monthWasteRecords) // { recyclable, general }
    },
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

    // ---------- Orçamento ----------
    totalExpenses() {
      return this.monthExpenses.reduce((sum, e) => sum + Number(e.amount), 0)
    },
    budgetLeft(state) {
      return budgetLeft(state.hubConfig.monthlyBudget, this.monthExpenses)
    },
    budgetStatus(state) {
      return budgetStatus(state.hubConfig.monthlyBudget, this.totalExpenses) // 'ok' | 'warning' | 'over'
    },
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
        date: localDate(),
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
    addExpense({ amount, description, date }) {
      const id = Math.max(0, ...this.operationalExpenses.map((e) => e.id)) + 1
      this.operationalExpenses.push({
        id,
        description,
        amount: Number(amount),
        date: date || localDate(),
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
