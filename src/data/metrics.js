// Fórmulas e constantes das métricas da ReAction (GDD + documento "Cálculo de métricas").
// Onde os dois documentos diferem, segue-se o GDD.
// Funções puras: recebem dados e devolvem números. Podem ser usadas em qualquer store ou página.

// ---------- Resíduos ----------

// Densidade de cada tipo de resíduo (kg por litro) — GDD, 5.3
export const WASTE_TYPES = [
  { id: 'recyclable', label: 'Recycled waste', density: 0.18, divertible: true }, // Recicláveis
  { id: 'general', label: 'General waste', density: 0.2, divertible: false }, // Indiferenciado
]

// Volumes dos contentores no formulário "Add a bin" (litros) — Figma, ecrã Profile
export const CONTAINER_SIZES = [60, 120, 240]

const densityOf = (type) => WASTE_TYPES.find((t) => t.id === type)?.density ?? 0

/** Peso do lixo (kg) = densidade × volume do recipiente × quantidade de recipientes */
export function wasteWeightKg({ type, capacity, quantity }) {
  return densityOf(type) * Number(capacity) * Number(quantity)
}

/** kg por tipo de resíduo, a partir de uma lista de registos de contentores */
export function kgByType(records) {
  const totals = Object.fromEntries(WASTE_TYPES.map((t) => [t.id, 0]))
  for (const record of records) totals[record.type] += wasteWeightKg(record)
  return totals
}

/** kg desviados do aterro = kg de recicláveis */
export function divertedKg(kg) {
  return kg.recyclable
}

/** kg totais = recicláveis + indiferenciado */
export function totalKg(kg) {
  return divertedKg(kg) + kg.general
}

/** Taxa de desvio (%) = kg recicláveis ÷ kg totais × 100 */
export function diversionRate(kg) {
  const total = totalKg(kg)
  return total ? (divertedKg(kg) / total) * 100 : 0
}

// ---------- Aterro ----------

export const FINE_RISK_THRESHOLD = 75 // % a partir da qual a margem é crítica
export const MAX_FINE_EUR = 216000 // coima máxima por sobrelotação
export const TGR_EUR_PER_KG = 0.04 // Taxa de Gestão de Resíduos (40 €/t em 2026)

/** Percentagem de ocupação = A ÷ Q × 100 (A = acumulado de indiferenciado, Q = quota máxima) */
export function landfillOccupancy(accumulatedKg, quotaKg) {
  return quotaKg ? (accumulatedKg / quotaKg) * 100 : 0
}

/** Margem (kg) = Quota máxima − Acumulado atual */
export function landfillMarginKg(accumulatedKg, quotaKg) {
  return quotaKg - accumulatedKg
}

/** Estado do aterro: 'safe' (< 75%), 'critical' (75–99%) ou 'exceeded' (≥ 100%) */
export function landfillStatus(occupancyPercent) {
  if (occupancyPercent >= 100) return 'exceeded'
  if (occupancyPercent >= FINE_RISK_THRESHOLD) return 'critical'
  return 'safe'
}

// ---------- Carbono ----------

// kg de CO₂e por kg de resíduo indiferenciado (documento: fonte APA/EEA a confirmar)
export const LANDFILL_CO2_FACTOR = 0.45

/** Limite mensal de carbono (t CO₂e) = capacidade do aterro (kg) × 0,45 ÷ 1000 — ex.: 2 000 kg → 0.90 t */
export function carbonLimitTonnes(landfillCapacityKg) {
  return (landfillCapacityKg * LANDFILL_CO2_FACTOR) / 1000
}

/** Pegada carbónica (t CO₂e) = kg indiferenciado × 0,45 ÷ 1000 */
export function carbonFootprintTonnes(generalKg) {
  return (generalKg * LANDFILL_CO2_FACTOR) / 1000
}

// ---------- Orçamento ----------

/** Saldo restante = Budget − Σ despesas */
export function budgetLeft(budget, expenses) {
  return budget - expenses.reduce((sum, e) => sum + Number(e.amount), 0)
}

/** Estado do saldo (documento "Cálculo de métricas"): 'ok' verde enquanto houver margem, 'over' vermelho se o orçamento for excedido */
// Guia de programação · módulo 2: verde < 75% gasto · lima 75–99% · vermelho ≥ 100% (orçamento excedido)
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

// ---------- Estados da taxa de desvio (Guia, módulo 3) ----------
// Comparada com a meta do gestor: vermelho < 40% da meta · amarelo 40–89% · verde ≥ 90% (Almost there!)
// · meta atingida ≥ 100% (badge Landfill Guardians + storylet S04)
export function diversionStatus(rate, goal) {
  if (goal <= 0 || rate >= goal) return 'reached'
  const ofGoal = (rate / goal) * 100
  if (ofGoal >= 90) return 'close'
  if (ofGoal >= 40) return 'warning'
  return 'danger'
}

// ---------- Estados da pegada de carbono (Guia, módulo 3) ----------
// O limite usa a mesma capacidade do aterro, por isso a % é igual à ocupação: mesma função de estado
export function carbonStatus(tonnes, limitTonnes) {
  return landfillStatus(limitTonnes > 0 ? (tonnes / limitTonnes) * 100 : 0)
}

// ---------- Mês atual (Guia, módulo 11) ----------
// Os indicadores usam só os registos do mês atual: no dia 1 tudo volta a zero sozinho
export function isThisMonth(isoDate, today = new Date()) {
  const month = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
  return String(isoDate).slice(0, 7) === month
}

// ---------- Participação (GDD, 2.1 e 7.1) — para o Perfil e o Ranking ----------

export const MONTHLY_MISSION_GOAL = 4 // meta fixa: 4 missões por mês, uma por semana

/** Taxa de participação individual (%) = missões concluídas no mês ÷ 4 × 100 (nunca passa dos 100%) */
export function individualParticipationRate(missionsCompletedThisMonth) {
  return Math.min(missionsCompletedThisMonth / MONTHLY_MISSION_GOAL, 1) * 100
}

/**
 * Taxa de participação da start-up (%) = colaboradores únicos com ≥ 1 missão ou troca concluída no mês
 * ÷ total de colaboradores registados na start-up até ao dia 1 × 100. Alimenta o Ranking de Participação Ativa.
 */
export function startupParticipationRate(activeMembers, registeredMembers) {
  return registeredMembers ? (activeMembers / registeredMembers) * 100 : 0
}
