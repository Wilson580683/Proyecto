// Respaldo y restauración de datos (JSON y Excel).

import { DEPARTMENTS } from '../data/departments.js'
import { buildStockIndex } from './stock.js'
import { downloadWorkbook } from './exportExcel.js'

function stamp() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate(),
  ).padStart(2, '0')}`
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

/** Respaldo completo (catálogo + movimientos) en JSON. */
export function exportBackupJson(state) {
  const payload = {
    app: 'upt-almacen',
    version: 1,
    exportedAt: new Date().toISOString(),
    materials: state.materials,
    entries: state.entries,
    exits: state.exits,
    departments: DEPARTMENTS,
  }
  downloadBlob(
    new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    }),
    `${stamp()}-respaldo-almacen-upt.json`,
  )
}

/** Respaldo legible en Excel: materiales, entradas y salidas. */
export async function exportBackupXlsx(state) {
  const index = buildStockIndex(state.materials, state.entries, state.exits)

  const materialsRows = [
    ['CÓDIGO', 'DESCRIPCIÓN', 'ÁREA / CATEGORÍA', 'CODIGO ORIGINAL', 'ENTRADA', 'SALIDA', 'STOCK'],
    ...state.materials.map((material) => {
      const totals = index.get(material.code)
      return [
        material.code,
        material.description,
        material.category,
        material.legacyCode ?? '',
        totals?.totalIn ?? 0,
        totals?.totalOut ?? 0,
        totals?.stock ?? 0,
      ]
    }),
  ]

  const totals = state.materials.reduce(
    (accumulator, material) => {
      const row = index.get(material.code)
      accumulator.totalIn += row?.totalIn ?? 0
      accumulator.totalOut += row?.totalOut ?? 0
      accumulator.stock += row?.stock ?? 0
      return accumulator
    },
    { totalIn: 0, totalOut: 0, stock: 0 },
  )
  materialsRows.push([
    '',
    '',
    '',
    'TOTALES',
    totals.totalIn,
    totals.totalOut,
    totals.stock,
  ])

  const entriesRows = [
    ['FACTURA Nº', 'CÓDIGO', 'DESCRIPCIÓN', 'FECHA', 'CANTIDAD'],
    ...state.entries.map((entry) => [
      entry.invoiceNumber,
      entry.materialCode,
      entry.description,
      entry.date,
      entry.quantity,
    ]),
  ]

  const exitsRows = [
    [
      'SOLICITUD Nº',
      'CÓDIGO',
      'DESCRIPCIÓN',
      'FECHA',
      'CANTIDAD',
      'DEPARTAMENTO',
      'RETIRA',
    ],
    ...state.exits.map((exit) => [
      exit.requestNumber,
      exit.materialCode,
      exit.description,
      exit.date,
      exit.quantity,
      exit.departmentName,
      exit.withdrawnBy,
    ]),
  ]

  const departmentsRows = [
    ['CÓDIGO', 'NOMBRE'],
    ...DEPARTMENTS.map((department) => [department.code, department.name]),
  ]

  await downloadWorkbook(`${stamp()}-respaldo-almacen-upt.xlsx`, [
    { name: 'Materiales', rows: materialsRows, widths: [16, 46, 22, 18, 12, 12, 12] },
    { name: 'Entradas', rows: entriesRows, widths: [18, 16, 46, 14, 12] },
    { name: 'Salidas', rows: exitsRows, widths: [18, 16, 46, 14, 12, 34, 26] },
    { name: 'Departamentos', rows: departmentsRows, widths: [14, 40] },
  ])
}

/** Lee y valida un respaldo JSON generado por la aplicación. */
export async function readBackupJson(file) {
  const text = await file.text()
  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('El archivo no es un JSON válido.')
  }

  if (
    !data ||
    !Array.isArray(data.materials) ||
    !Array.isArray(data.entries) ||
    !Array.isArray(data.exits)
  ) {
    throw new Error(
      'El archivo no tiene el formato esperado (materiales, entradas y salidas).',
    )
  }

  return {
    materials: data.materials,
    entries: data.entries,
    exits: data.exits,
  }
}
