import { wasteWeightKg } from './metrics.js'
import { localDate } from './dates.js'

// Posições das zonas no Mapa de Calor
const zonePositions = {
  A: { x: 18.1, y: 54 },
  B: { x: 49, y: 34 },
  C: { x: 49, y: 17.2 },
  D: { x: 68, y: 24 },
  E: { x: 17, y: 23.3 },
  F: { x: 60, y: 60 },
  G: { x: 33, y: 72 },
}

export function getHeatMapZones(hubZones, wasteRecords, currentMonth = localDate().slice(0, 7)) {
  // Para agrupar os registos por zona, e calcular os totais de resíduos recicláveis/gerais e taxa de separação
  const wasteByZone = new Map()

  for (const record of wasteRecords) {
    // Apenas registos do mês corrente
    if (String(record.date).slice(0, 7) !== currentMonth) continue

    // Inicializa os totais da zona se ainda não existirem
    const totals = wasteByZone.get(record.zoneId) ?? {
      recycledWaste: 0,
      generalWaste: 0,
      hasData: true,
    }
    // Acumula o peso do resíduo reciclável ou geral
    const key = record.type === 'recyclable' ? 'recycledWaste' : 'generalWaste'
    totals[key] += wasteWeightKg(record)
    wasteByZone.set(record.zoneId, totals)
  }
  // Cria o array final de zonas com totais e taxa de separação
  return hubZones.map((zone) => {
    // Obtém os totais da zona, ou valores padrão se não houver registos
    const totals = wasteByZone.get(zone.id) ?? {
      recycledWaste: 0,
      generalWaste: 0,
      hasData: false,
    }

    const totalWaste = totals.recycledWaste + totals.generalWaste
    // Taxa de separação: (resíduo reciclável / total de resíduos) × 100, ou null se não houver dados
    const sortingRate = totals.hasData && totalWaste ? (totals.recycledWaste / totalWaste) * 100 : null
    // Retorna a zona com totais, posição, taxa de separação e cor do círculo
    return {
      ...zone,
      ...totals,
      ...(zonePositions[zone.id] ?? { x: 50, y: 50 }),
      sortingRate,
      color: !totals.hasData ? 'gray' : sortingRate < 40 ? 'red' : sortingRate < 70 ? 'yellow' : 'green',
    }
  })
}
