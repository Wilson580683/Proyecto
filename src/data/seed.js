// Generador determinista de movimientos de demostración.
//
// El stock nunca se escribe a mano: se deriva de las entradas y salidas.
// Estas entradas/salidas se generan una sola vez (al primer arranque) y
// quedan guardadas en localStorage como cualquier otro movimiento.
//
// El generador usa una semilla fija para que las cantidades sean estables
// entre "Restablecer datos demo", pero las fechas son relativas al día
// de la generación.

import { DEPARTMENTS } from './departments.js'
import { PEOPLE } from './people.js'

const DAY_MS = 86_400_000

/** PRNG rápido y determinista (mulberry32). */
function mulberry32(seed) {
  let a = seed >>> 0
  return function random() {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function isoDate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/**
 * Construye entradas y salidas de ejemplo para todo el catálogo.
 * @param {Array<{id:string, code:string, description:string}>} materials
 */
export function buildSeedMovements(materials, options = {}) {
  const { seed = 20260101, now = new Date() } = options
  const random = mulberry32(seed)

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const daysAgo = (n) => isoDate(new Date(today.getTime() - n * DAY_MS))

  const entries = []
  const exits = []
  const stock = new Map()
  const firstEntryDaysAgo = new Map()
  let invoiceSeq = 1000
  let requestSeq = 100

  materials.forEach((material, index) => {
    // 50% de los artículos reciben dos lotes, el resto uno.
    const lots = random() < 0.5 ? 1 : 2
    for (let lot = 0; lot < lots; lot += 1) {
      // ~10% de los lotes no se registran: el artículo queda agotado.
      // (Las entradas siempre tienen cantidad ≥ 1, como exige la especificación.)
      if (random() < 0.1) continue

      const quantity = 4 + Math.floor(random() * 147)
      const ago = 15 + Math.floor(random() * 150)
      const date = daysAgo(ago)
      entries.push({
        id: `ent-seed-${index}-${lot}`,
        invoiceNumber: `FAC-${invoiceSeq++}`,
        materialCode: material.code,
        description: material.description,
        date,
        quantity,
      })
      stock.set(material.code, (stock.get(material.code) ?? 0) + quantity)

      const oldest = firstEntryDaysAgo.get(material.code)
      if (oldest === undefined || ago > oldest) {
        firstEntryDaysAgo.set(material.code, ago)
      }
    }
  })

  const withStock = materials.filter((m) => (stock.get(m.code) ?? 0) > 0)
  const exitsToCreate = Math.min(140, withStock.length)

  for (let i = 0; i < exitsToCreate; i += 1) {
    const material = withStock[Math.floor(random() * withStock.length)]
    const available = stock.get(material.code) ?? 0
    if (available <= 0) continue

    const quantity = 1 + Math.floor(random() * Math.min(available, 25))
    const department =
      DEPARTMENTS[Math.floor(random() * DEPARTMENTS.length)]
    const withdrawnBy = PEOPLE[Math.floor(random() * PEOPLE.length)]
    // La salida nunca puede ser anterior a la primera entrada del artículo.
    const maxDaysAgo = Math.min(60, firstEntryDaysAgo.get(material.code) ?? 0)
    const exitAgo = Math.floor(random() * (maxDaysAgo + 1))

    exits.push({
      id: `sal-seed-${i}`,
      requestNumber: `SOL-${String(requestSeq++).padStart(4, '0')}`,
      materialCode: material.code,
      description: material.description,
      date: daysAgo(exitAgo),
      quantity,
      departmentCode: department.code,
      departmentName: department.name,
      withdrawnBy,
    })

    stock.set(material.code, available - quantity)
  }

  return { entries, exits }
}
