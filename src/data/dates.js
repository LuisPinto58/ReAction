// Datas no fuso horário do utilizador (e não em UTC, como faz toISOString()).

/** Data local de hoje no formato YYYY-MM-DD, para campos type="date" e para guardar registos */
export function localDate(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}
