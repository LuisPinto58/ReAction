// Datas no fuso horário do utilizador (e não em UTC, como faz toISOString()).

/** Data local de hoje no formato YYYY-MM-DD, para campos type="date" e para guardar registos */
export function localDate(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/**
 * Converte uma data guardada como "YYYY-MM-DD" num Date à meia-noite LOCAL.
 * (new Date('YYYY-MM-DD') lê a data como meia-noite em UTC, o que mostra o dia anterior a oeste de UTC.)
 */
export function parseLocalDate(value) {
  const [y, m, d] = String(value).split('-').map(Number)
  return new Date(y, m - 1, d)
}
