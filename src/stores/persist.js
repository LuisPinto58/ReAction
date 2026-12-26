// Guarda as stores no localStorage
export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(`reaction:${key}`)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(`reaction:${key}`, JSON.stringify(value))
  } catch {
    /* sem localStorage: fica só em memória */
  }
}
