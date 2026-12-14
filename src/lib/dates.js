// Utilidades de fechas (se manejan como cadenas ISO "YYYY-MM-DD").

export function todayISO() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function isValidISODate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(value ?? ''))
}

/** "2026-12-13" -> "13/12/2026" */
export function formatDate(value) {
  if (!isValidISODate(value)) return value || '—'
  const [y, m, d] = value.split('-')
  return `${d}/${m}/${y}`
}

/** "2026-12-13" -> "13 de diciembre de 2026" */
export function formatDateLong(value) {
  if (!isValidISODate(value)) return value || '—'
  const [y, m, d] = value.split('-').map(Number)
  const months = [
    'enero',
    'febrero',
    'marzo',
    'abril',
    'mayo',
    'junio',
    'julio',
    'agosto',
    'septiembre',
    'octubre',
    'noviembre',
    'diciembre',
  ]
  return `${d} de ${months[m - 1]} de ${y}`
}

export function formatDateTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return `${formatDate(
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
      date.getDate(),
    ).padStart(2, '0')}`,
  )} ${String(date.getHours()).padStart(2, '0')}:${String(
    date.getMinutes(),
  ).padStart(2, '0')}`
}

/** Compara dos fechas ISO; las vacías cuentan como "sin límite". */
export function inDateRange(value, from, to) {
  if (!isValidISODate(value)) return true
  if (from && value < from) return false
  if (to && value > to) return false
  return true
}
