// Guarda o estado das stores no localStorage, para não se perder ao recarregar a página.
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
    /* sem armazenamento disponível: o estado fica só em memória */
  }
}
