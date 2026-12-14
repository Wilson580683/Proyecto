// Persistencia local (localStorage) con versión de esquema.
// La aplicación funciona 100% en el navegador: no hay backend.

import { MATERIALS_SEED } from '../data/materials.js'
import { buildSeedMovements } from '../data/seed.js'

export const STORAGE_KEY = 'upt-almacen:v1'
export const SCHEMA_VERSION = 1

export function createSeedState(now = new Date()) {
  const materials = MATERIALS_SEED.map((material) => ({ ...material }))
  const { entries, exits } = buildSeedMovements(materials, { now })
  return {
    version: SCHEMA_VERSION,
    materials,
    entries,
    exits,
    savedAt: now.toISOString(),
  }
}

export function isValidState(value) {
  return (
    value &&
    typeof value === 'object' &&
    Array.isArray(value.materials) &&
    Array.isArray(value.entries) &&
    Array.isArray(value.exits)
  )
}

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!isValidState(parsed)) return null
    return parsed
  } catch (error) {
    console.warn('No se pudo leer el almacenamiento local:', error)
    return null
  }
}

export function saveState(state) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...state, version: SCHEMA_VERSION }),
    )
    return true
  } catch (error) {
    console.error('No se pudo guardar en el almacenamiento local:', error)
    return false
  }
}

export function clearState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch (error) {
    console.warn('No se pudo limpiar el almacenamiento local:', error)
  }
}

export function storageSizeKb() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) ?? ''
    return Math.round((raw.length * 2) / 1024)
  } catch {
    return 0
  }
}
