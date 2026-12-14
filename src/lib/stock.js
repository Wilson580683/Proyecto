// Cálculo de stock. Regla de la especificación:
//   Stock Actual = Σ Entradas - Σ Salidas
// El stock nunca se guarda en el catálogo; siempre se deriva de los movimientos.

export function buildStockIndex(materials, entries, exits) {
  const index = new Map()

  for (const material of materials) {
    index.set(material.code, {
      code: material.code,
      totalIn: 0,
      totalOut: 0,
      stock: 0,
    })
  }

  for (const entry of entries) {
    const row = index.get(entry.materialCode)
    if (row) row.totalIn += Number(entry.quantity) || 0
  }

  for (const exit of exits) {
    const row = index.get(exit.materialCode)
    if (row) row.totalOut += Number(exit.quantity) || 0
  }

  for (const row of index.values()) {
    row.stock = row.totalIn - row.totalOut
  }

  return index
}

export function stockOf(index, code) {
  return index.get(code)?.stock ?? 0
}

/** Filas combinadas de material + totales, listas para tablas y reportes. */
export function withStock(materials, index) {
  return materials.map((material) => ({
    ...material,
    totalIn: index.get(material.code)?.totalIn ?? 0,
    totalOut: index.get(material.code)?.totalOut ?? 0,
    stock: index.get(material.code)?.stock ?? 0,
  }))
}
