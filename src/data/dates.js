// Datas no fuso horário local (toISOString() usa UTC)

// Hoje em YYYY-MM-DD
export function localDate(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

// "YYYY-MM-DD" → Date à meia-noite local (new Date() leria em UTC)
export function parseLocalDate(value) {
  const [y, m, d] = String(value).split('-').map(Number)
  return new Date(y, m - 1, d)
}
