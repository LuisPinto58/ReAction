// Fórmulas e constantes do documento "Cálculo de métricas" (ReAction).
// Funções puras: recebem dados e devolvem números. Podem ser usadas em qualquer store ou página.

// ---------- Resíduos ----------

// Densidade de cada tipo de resíduo (kg por litro)
export const WASTE_TYPES = [
  { id: 'general', label: 'General waste', density: 0.2, divertible: false }, // Indiferenciado
  { id: 'paper', label: 'Paper', density: 0.12, divertible: true },
  { id: 'plastic', label: 'Plastic', density: 0.08, divertible: true },
  { id: 'glass', label: 'Glass', density: 0.35, divertible: true },
  { id: 'organic', label: 'Organic', density: 0.7, divertible: true },
]

// Capacidades dos contentores disponíveis no formulário (litros)
export const CONTAINER_SIZES = [140, 240, 1100]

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

/** kg_Desviados = plástico + papel + vidro + orgânicos */
export function divertedKg(kg) {
  return kg.plastic + kg.paper + kg.glass + kg.organic
}

/** kg_Totais = kg_Desviados + kg_Indiferenciado */
export function totalKg(kg) {
  return divertedKg(kg) + kg.general
}

/** Taxa de desvio (%) = kg_Desviados ÷ kg_Totais × 100 */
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

/** Pegada carbónica (t CO₂e) = kg indiferenciado × 0,45 ÷ 1000 */
export function carbonFootprintTonnes(generalKg) {
  return (generalKg * LANDFILL_CO2_FACTOR) / 1000
}

// kg de CO₂e evitados por kg desviado, e por artigo trocado
export const MITIGATION_FACTORS = { plastic: 1.75, paper: 0.55, glass: 0.35, organic: 0.45 }
export const SWAP_CO2_KG = 2.0

/** Emissões mitigadas (t CO₂e) = (plástico×1,75 + papel×0,55 + vidro×0,35 + orgânicos×0,45 + trocas×2,0) ÷ 1000 */
export function mitigatedEmissionsTonnes(kg, swappedItems = 0) {
  const fromWaste = Object.entries(MITIGATION_FACTORS).reduce((sum, [type, f]) => sum + kg[type] * f, 0)
  return (fromWaste + swappedItems * SWAP_CO2_KG) / 1000
}

// ---------- Orçamento ----------

export const EXPENSE_CATEGORIES = [
  'Waste management and collection', // Gestão e Recolha de Resíduos
  'Materials and equipment', // Materiais e Equipamentos
  'Events and campaigns', // Eventos e Campanhas
  'Other operating costs', // Outros Gastos Operacionais
]

/** Saldo restante = Budget − Σ despesas */
export function budgetLeft(budget, expenses) {
  return budget - expenses.reduce((sum, e) => sum + Number(e.amount), 0)
}

/** Total gasto por categoria, para a distribuição orçamental */
export function expensesByCategory(expenses) {
  const totals = Object.fromEntries(EXPENSE_CATEGORIES.map((c) => [c, 0]))
  for (const e of expenses) totals[e.category] = (totals[e.category] ?? 0) + Number(e.amount)
  return totals
}

// ---------- Comunidade (para o Hub, as Trocas e o Perfil) ----------

/** Taxa de concretização de trocas (%) = artigos 'Trocado' ÷ total de artigos × 100 */
export function swapCompletionRate(swappedItems, totalItems) {
  return totalItems ? (swappedItems / totalItems) * 100 : 0
}

/** Índice individual (pontos) = missões × 50 + registos de resíduos × 10 + trocas × 30 */
export function individualIndex({ missions = 0, wasteLogs = 0, swaps = 0 }) {
  return missions * 50 + wasteLogs * 10 + swaps * 30
}

/** Taxa de adesão comunitária (%) = utilizadores ativos no mês ÷ total de membros × 100 */
export function communityAdoptionRate(activeUsers, totalMembers) {
  return totalMembers ? (activeUsers / totalMembers) * 100 : 0
}
