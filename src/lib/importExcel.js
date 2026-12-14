// Importación de la hoja de cálculo original de Excel.
//
// No asume un formato exacto: busca la fila de encabezados por alias
// (CÓDIGO, DESCRIPCIÓN, ÁREA, ENTRADA, SALIDA, STOCK), detecta los
// encabezados de bloque (filas amarillas tipo "PAPELERIA") y devuelve
// una vista previa con advertencias antes de confirmar la importación.

import { canonicalCategory } from '../data/categories.js'
import { normalizeCode } from './codes.js'

async function loadXlsx() {
  return import('xlsx')
}

const HEADER_ALIASES = {
  code: ['CODIGO', 'CODIGO DEL ARTICULO', 'COD', 'ARTICULO'],
  description: [
    'DESCRIPCION',
    'DESCRIPCION DEL ARTICULO',
    'DESCRIPCION DEL MATERIAL',
    'MATERIAL',
    'NOMBRE',
  ],
  category: ['AREA', 'CATEGORIA', 'DEPARTAMENTO', 'RUBRO', 'GRUPO'],
  stock: ['STOCK', 'STOCK ACTUAL', 'EXISTENCIA', 'EXISTENCIAS', 'SALDO', 'SALDO ACTUAL'],
  entrada: ['ENTRADA', 'ENTRADAS', 'INGRESO', 'INGRESOS', 'TOTAL ENTRADA', 'TOTAL ENTRADAS'],
  salida: ['SALIDA', 'SALIDAS', 'EGRESO', 'EGRESOS', 'TOTAL SALIDA', 'TOTAL SALIDAS'],
}

function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase()
}

function numeric(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  const text = String(value ?? '')
    .trim()
    .replace(/\.(?=\d{3}\b)/g, '')
    .replace(',', '.')
  if (!text) return null
  const parsed = Number.parseFloat(text)
  return Number.isFinite(parsed) ? parsed : null
}

function detectHeaderRow(aoa) {
  const limit = Math.min(aoa.length, 50)

  for (let rowIndex = 0; rowIndex < limit; rowIndex += 1) {
    const row = aoa[rowIndex] ?? []
    const cols = {}
    let matches = 0

    row.forEach((cell, columnIndex) => {
      const text = normalizeText(cell)
      if (!text) return

      for (const [field, aliases] of Object.entries(HEADER_ALIASES)) {
        if (cols[field] !== undefined) continue
        const exact = aliases.includes(text)
        const partial = aliases.some(
          (alias) => alias.length >= 4 && (text.startsWith(alias) || text.includes(alias)),
        )
        if (exact || partial) {
          cols[field] = columnIndex
          matches += 1
          break
        }
      }
    })

    const hasCode = cols.code !== undefined
    const hasBalance =
      cols.stock !== undefined ||
      (cols.entrada !== undefined && cols.salida !== undefined)

    if (hasCode && hasBalance) return { rowIndex, cols, matches }
  }

  return null
}

function isCategoryHeaderRow(row) {
  const nonEmpty = row.filter((cell) => normalizeText(cell) !== '')
  if (nonEmpty.length !== 1) return null
  const text = normalizeText(nonEmpty[0])
  if (text.length > 40) return null
  return canonicalCategory(nonEmpty[0])
}

function extractFromSheet(aoa, sheetName) {
  const header = detectHeaderRow(aoa)
  if (!header) return null

  const materials = []
  const warnings = []
  const seen = new Set()
  let currentCategory = null
  let skipped = 0

  for (let rowIndex = header.rowIndex + 1; rowIndex < aoa.length; rowIndex += 1) {
    const row = aoa[rowIndex] ?? []
    const valueOf = (field) =>
      header.cols[field] === undefined ? null : row[header.cols[field]]

    const rawCode = valueOf('code')
    const rawDescription = valueOf('description')
    const code = normalizeCode(rawCode)
    const description = String(rawDescription ?? '')
      .trim()
      .replace(/\s+/g, ' ')
      .toUpperCase()

    // Los encabezados de bloque del Excel (filas amarillas tipo "PAPELERIA")
    // suelen ocupar una sola celda, normalmente la del código.
    const nonEmptyCells = row.filter((cell) => normalizeText(cell) !== '')
    if (nonEmptyCells.length === 1) {
      const category = isCategoryHeaderRow(row)
      if (category) {
        currentCategory = category
        continue
      }
    }

    if (!code && !description) {
      continue
    }

    if (!code) {
      skipped += 1
      warnings.push(`Fila ${rowIndex + 1}: descripción sin código, se omitió.`)
      continue
    }

    if (['TOTAL', 'TOTALES', 'SUBTOTAL'].includes(code) || /^TOTAL/.test(description)) {
      continue
    }

    if (code.length > 40) {
      skipped += 1
      warnings.push(`Fila ${rowIndex + 1}: código inválido, se omitió.`)
      continue
    }

    if (seen.has(code)) {
      skipped += 1
      warnings.push(`Código repetido "${code}" (fila ${rowIndex + 1}), se omitió.`)
      continue
    }

    const stockValue = numeric(valueOf('stock'))
    const entryValue = numeric(valueOf('entrada'))
    const exitValue = numeric(valueOf('salida'))

    let stock = stockValue
    if (stock === null) {
      stock = (entryValue ?? 0) - (exitValue ?? 0)
    }

    if (stock < 0) {
      warnings.push(
        `Código "${code}": stock negativo en el archivo, se ajustó a 0.`,
      )
      stock = 0
    }

    const mappedCategory =
      canonicalCategory(valueOf('category')) ?? currentCategory ?? 'VARIOS'

    seen.add(code)
    materials.push({
      code,
      description:
        description || `SIN DESCRIPCIÓN (${code})`,
      category: mappedCategory,
      stock: Math.round(stock),
    })
  }

  return {
    sheetName,
    materials,
    warnings,
    skipped,
  }
}

/** Lee un archivo .xlsx/.xls/.csv y elige la hoja con más artículos detectados. */
export async function parseInventoryWorkbook(file) {
  const buffer = await file.arrayBuffer()
  const XLSX = await loadXlsx()
  const workbook = XLSX.read(buffer, { type: 'array' })

  const candidates = []

  for (const sheetName of workbook.SheetNames) {
    const worksheet = workbook.Sheets[sheetName]
    if (!worksheet) continue
    const aoa = XLSX.utils.sheet_to_json(worksheet, {
      header: 1,
      raw: true,
      defval: null,
      blankrows: false,
    })
    const result = extractFromSheet(aoa, sheetName)
    if (result) candidates.push(result)
  }

  if (!candidates.length) {
    throw new Error(
      'No se encontró una tabla con columnas CÓDIGO y STOCK / ENTRADA-SALIDA en el archivo. Verifique el formato del Excel.',
    )
  }

  candidates.sort((a, b) => b.materials.length - a.materials.length)
  const best = candidates[0]

  if (!best.materials.length) {
    throw new Error(
      `Se detectaron encabezados en la hoja "${best.sheetName}" pero no se encontraron artículos válidos.`,
    )
  }

  return best
}
