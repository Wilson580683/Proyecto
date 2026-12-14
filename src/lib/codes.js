// Utilidades de códigos de material.

/**
 * Normaliza un código: quita espacios (incluidos internos), puntos y
 * convierte a mayúsculas. Los códigos originales con espacios del Excel
 * (`CAJA 1000`) quedan como `CAJA1000`, conservando el original en
 * `legacyCode` para búsquedas.
 */
export function normalizeCode(raw) {
  return String(raw ?? '')
    .trim()
    .replace(/[\s.]+/g, '')
    .toUpperCase()
}

/** Prefijo derivado de la primera palabra de la descripción (máx. 6). */
export function descriptionPrefix(description) {
  const firstWord = String(description ?? '')
    .trim()
    .split(/\s+/)[0]
    ?.normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9]/g, '')
    .toUpperCase()

  return (firstWord || '').slice(0, 6) || 'MAT'
}

/** Mayor sufijo numérico presente en los códigos del catálogo. */
export function lastCorrelative(materials) {
  let max = 0
  for (const material of materials) {
    const match = String(material.code).match(/(\d+)$/)
    if (!match) continue
    const value = Number.parseInt(match[1], 10)
    if (Number.isFinite(value) && value > max) max = value
  }
  return max
}

/**
 * Genera el siguiente código: prefijo de la descripción + correlativo
 * global. Ej.: "HOJA TIPO CARTA" -> HOJA1131.
 */
export function nextMaterialCode(materials, description = '') {
  const prefix = descriptionPrefix(description)
  const existing = new Set(materials.map((m) => m.code))
  let correlative = lastCorrelative(materials) + 1
  let candidate = `${prefix}${correlative}`
  while (existing.has(candidate)) {
    correlative += 1
    candidate = `${prefix}${correlative}`
  }
  return candidate
}

/** Búsqueda tolerante: código, código legado o descripción. */
export function matchesMaterial(material, rawQuery) {
  const query = String(rawQuery ?? '').trim()
  if (!query) return true
  const upper = query.toUpperCase()
  const compact = normalizeCode(query)
  return (
    material.code.includes(compact) ||
    (material.legacyCode ?? '').toUpperCase().includes(upper) ||
    material.description.toUpperCase().includes(upper)
  )
}
