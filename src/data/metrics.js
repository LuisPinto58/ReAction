// Fórmulas das métricas (funções puras, usadas pelas stores)

// ---------- Resíduos ----------

// Densidade em kg por litro
export const WASTE_TYPES = [
  { id: 'recyclable', label: 'Recycled waste', density: 0.18, divertible: true },
  { id: 'general', label: 'General waste', density: 0.2, divertible: false },
]

// Volumes dos contentores (L)
export const CONTAINER_SIZES = [60, 120, 240]

const densityOf = (type) => WASTE_TYPES.find((t) => t.id === type)?.density ?? 0

// kg = densidade × litros × quantidade
export function wasteWeightKg({ type, capacity, quantity }) {
  return densityOf(type) * Number(capacity) * Number(quantity)
}

export function kgByType(records) {
  const totals = Object.fromEntries(WASTE_TYPES.map((t) => [t.id, 0]))
  for (const record of records) totals[record.type] += wasteWeightKg(record)
  return totals
}

// desviado = recicláveis
export function divertedKg(kg) {
  return kg.recyclable
}

export function totalKg(kg) {
  return divertedKg(kg) + kg.general
}

// % = recicláveis ÷ total × 100
export function diversionRate(kg) {
  const total = totalKg(kg)
  return total ? (divertedKg(kg) / total) * 100 : 0
}

// ---------- Aterro ----------

export const FINE_RISK_THRESHOLD = 75 // %
export const MAX_FINE_EUR = 216000 // €
export const TGR_EUR_PER_KG = 0.04 // € por kg

// % = indiferenciado ÷ capacidade × 100
export function landfillOccupancy(accumulatedKg, quotaKg) {
  return quotaKg ? (accumulatedKg / quotaKg) * 100 : 0
}

export function landfillMarginKg(accumulatedKg, quotaKg) {
  return quotaKg - accumulatedKg
}

// safe < 75% · critical 75–99% · exceeded ≥ 100%
export function landfillStatus(occupancyPercent) {
  if (occupancyPercent >= 100) return 'exceeded'
  if (occupancyPercent >= FINE_RISK_THRESHOLD) return 'critical'
  return 'safe'
}

// ---------- Carbono ----------

// kg CO₂e por kg de indiferenciado
export const LANDFILL_CO2_FACTOR = 0.45

// 2 000 kg → 0.90 t
export function carbonLimitTonnes(landfillCapacityKg) {
  return (landfillCapacityKg * LANDFILL_CO2_FACTOR) / 1000
}

export function carbonFootprintTonnes(generalKg) {
  return (generalKg * LANDFILL_CO2_FACTOR) / 1000
}

// ---------- Orçamento ----------

export function budgetLeft(budget, expenses) {
  return budget - expenses.reduce((sum, e) => sum + Number(e.amount), 0)
}

// ok < 75% gasto · warning 75–99% · over ≥ 100%
export const BUDGET_WARNING_THRESHOLD = 75

export function budgetSpentPercent(budget, spent) {
  return budget > 0 ? (spent / budget) * 100 : 0
}

export function budgetStatus(budget, spent) {
  const percent = budgetSpentPercent(budget, spent)
  if (percent >= 100) return 'over'
  if (percent >= BUDGET_WARNING_THRESHOLD) return 'warning'
  return 'ok'
}

// ---------- Desvio (em relação à meta) ----------
// danger < 40% · warning 40–89% · close ≥ 90% · reached ≥ 100%
export function diversionStatus(rate, goal) {
  if (goal <= 0 || rate >= goal) return 'reached'
  const ofGoal = (rate / goal) * 100
  if (ofGoal >= 90) return 'close'
  if (ofGoal >= 40) return 'warning'
  return 'danger'
}

// ---------- Carbono: mesmos estados do aterro ----------
export function carbonStatus(tonnes, limitTonnes) {
  return landfillStatus(limitTonnes > 0 ? (tonnes / limitTonnes) * 100 : 0)
}

// ---------- Mês atual ----------
export function isThisMonth(isoDate, today = new Date()) {
  const month = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
  return String(isoDate).slice(0, 7) === month
}

// ---------- Participação ----------

export const MONTHLY_MISSION_GOAL = 4 // missões por mês

// % = missões do mês ÷ 4 × 100 (máx. 100)
export function individualParticipationRate(missionsCompletedThisMonth) {
  return Math.min(missionsCompletedThisMonth / MONTHLY_MISSION_GOAL, 1) * 100
}

// % = colaboradores com ≥ 1 missão ou troca ÷ colaboradores registados até dia 1 × 100
export function startupParticipationRate(activeMembers, registeredMembers) {
  return registeredMembers ? (activeMembers / registeredMembers) * 100 : 0
}
