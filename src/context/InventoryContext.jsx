import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { CATEGORY_IDS } from '../data/categories.js'
import { findDepartment } from '../data/departments.js'
import { normalizeCode, nextMaterialCode } from '../lib/codes.js'
import { isValidISODate } from '../lib/dates.js'
import { buildStockIndex, withStock } from '../lib/stock.js'
import { createSeedState, loadState, saveState } from '../lib/storage.js'

const InventoryContext = createContext(null)

function uid(prefix) {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function cleanDescription(value) {
  return String(value ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .toUpperCase()
}

export function InventoryProvider({ children }) {
  const [state, setState] = useState(() => loadState() ?? createSeedState())
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    saveState(state)
  }, [state])

  useEffect(() => {
    if (!notice) return undefined
    const timer = setTimeout(() => setNotice(null), 5000)
    return () => clearTimeout(timer)
  }, [notice])

  const notify = useCallback((tone, message) => {
    setNotice({ id: Date.now(), tone, message })
  }, [])

  const dismissNotice = useCallback(() => setNotice(null), [])

  const stockIndex = useMemo(
    () => buildStockIndex(state.materials, state.entries, state.exits),
    [state.materials, state.entries, state.exits],
  )

  const rows = useMemo(
    () => withStock(state.materials, stockIndex),
    [state.materials, stockIndex],
  )

  const materialByCode = useMemo(
    () => new Map(state.materials.map((material) => [material.code, material])),
    [state.materials],
  )

  const stats = useMemo(() => {
    let withStockCount = 0
    let outOfStockCount = 0
    let totalUnits = 0

    for (const row of rows) {
      if (row.stock > 0) withStockCount += 1
      if (row.stock === 0) outOfStockCount += 1
      totalUnits += row.stock
    }

    return {
      materials: rows.length,
      withStock: withStockCount,
      outOfStock: outOfStockCount,
      totalUnits,
      entries: state.entries.length,
      exits: state.exits.length,
    }
  }, [rows, state.entries.length, state.exits.length])

  const getMaterial = useCallback(
    (code) => materialByCode.get(normalizeCode(code)) ?? null,
    [materialByCode],
  )

  const stockOf = useCallback(
    (code) => stockIndex.get(normalizeCode(code))?.stock ?? 0,
    [stockIndex],
  )

  const addMaterial = useCallback(
    ({ description, category }) => {
      const clean = cleanDescription(description)

      if (!clean) return { ok: false, error: 'La descripción es obligatoria.' }
      if (!CATEGORY_IDS.includes(category)) {
        return { ok: false, error: 'Seleccione un área / categoría válida.' }
      }
      if (
        state.materials.some(
          (material) => material.description.toUpperCase() === clean,
        )
      ) {
        return { ok: false, error: 'Ya existe un artículo con esa descripción.' }
      }

      const material = {
        id: uid('mat'),
        code: nextMaterialCode(state.materials, clean),
        description: clean,
        category,
        createdAt: new Date().toISOString().slice(0, 10),
      }

      setState((previous) => ({
        ...previous,
        materials: [...previous.materials, material],
      }))

      return { ok: true, material }
    },
    [state.materials],
  )

  const addEntry = useCallback(
    ({ invoiceNumber, materialCode, date, quantity }) => {
      const invoice = String(invoiceNumber ?? '').trim()
      if (!invoice) return { ok: false, error: 'El número de factura es obligatorio.' }

      const material = materialByCode.get(normalizeCode(materialCode))
      if (!material) return { ok: false, error: 'Seleccione un material válido.' }

      if (!isValidISODate(date)) {
        return { ok: false, error: 'Ingrese una fecha válida.' }
      }

      const qty = Number(quantity)
      if (!Number.isInteger(qty) || qty < 1) {
        return { ok: false, error: 'La cantidad debe ser un número entero mayor o igual a 1.' }
      }

      const entry = {
        id: uid('ent'),
        invoiceNumber: invoice,
        materialCode: material.code,
        description: material.description,
        date,
        quantity: qty,
      }

      setState((previous) => ({
        ...previous,
        entries: [...previous.entries, entry],
      }))

      return { ok: true, entry }
    },
    [materialByCode],
  )

  const addExit = useCallback(
    ({
      requestNumber,
      materialCode,
      date,
      quantity,
      departmentCode,
      withdrawnBy,
    }) => {
      const request = String(requestNumber ?? '').trim()
      if (!request) return { ok: false, error: 'El número de solicitud es obligatorio.' }

      const material = materialByCode.get(normalizeCode(materialCode))
      if (!material) return { ok: false, error: 'Seleccione un material válido.' }

      if (!isValidISODate(date)) {
        return { ok: false, error: 'Ingrese una fecha válida.' }
      }

      const qty = Number(quantity)
      if (!Number.isInteger(qty) || qty < 1) {
        return { ok: false, error: 'La cantidad debe ser un número entero mayor o igual a 1.' }
      }

      const department = findDepartment(departmentCode)
      if (!department) {
        return { ok: false, error: 'Código de departamento no válido.' }
      }

      const person = String(withdrawnBy ?? '').trim()
      if (!person) return { ok: false, error: 'Indique el nombre de quien retira.' }

      const available = stockIndex.get(material.code)?.stock ?? 0
      if (qty > available) {
        return {
          ok: false,
          error: `Stock insuficiente. Disponible: ${available} unidades.`,
        }
      }

      const exit = {
        id: uid('sal'),
        requestNumber: request,
        materialCode: material.code,
        description: material.description,
        date,
        quantity: qty,
        departmentCode: department.code,
        departmentName: department.name,
        withdrawnBy: person,
      }

      setState((previous) => ({
        ...previous,
        exits: [...previous.exits, exit],
      }))

      return { ok: true, exit }
    },
    [materialByCode, stockIndex],
  )

  const replaceData = useCallback((payload) => {
    setState((previous) => ({
      version: previous.version ?? 1,
      materials: payload.materials,
      entries: payload.entries ?? [],
      exits: payload.exits ?? [],
    }))
  }, [])

  const mergeData = useCallback((payload) => {
    setState((previous) => {
      const materialByCodeLocal = new Map(
        previous.materials.map((material) => [material.code, material]),
      )

      for (const incoming of payload.materials ?? []) {
        const existing = materialByCodeLocal.get(incoming.code)
        materialByCodeLocal.set(incoming.code, {
          id: existing?.id ?? incoming.id ?? uid('mat'),
          code: incoming.code,
          description: incoming.description,
          category: incoming.category ?? 'VARIOS',
          legacyCode: incoming.legacyCode ?? existing?.legacyCode,
          createdAt: existing?.createdAt ?? incoming.createdAt ?? new Date().toISOString().slice(0, 10),
        })
      }

      const entryIds = new Set(previous.entries.map((entry) => entry.id))
      const exitIds = new Set(previous.exits.map((exit) => exit.id))

      return {
        ...previous,
        materials: [...materialByCodeLocal.values()],
        entries: [
          ...previous.entries,
          ...(payload.entries ?? []).filter((entry) => !entryIds.has(entry.id)),
        ],
        exits: [
          ...previous.exits,
          ...(payload.exits ?? []).filter((exit) => !exitIds.has(exit.id)),
        ],
      }
    })
  }, [])

  const resetDemo = useCallback(() => {
    setState(createSeedState(new Date()))
  }, [])

  const clearMovements = useCallback(() => {
    setState((previous) => ({ ...previous, entries: [], exits: [] }))
  }, [])

  const value = {
    state,
    materials: state.materials,
    entries: state.entries,
    exits: state.exits,
    rows,
    stats,
    stockIndex,
    getMaterial,
    stockOf,
    addMaterial,
    addEntry,
    addExit,
    replaceData,
    mergeData,
    resetDemo,
    clearMovements,
    notice,
    notify,
    dismissNotice,
  }

  return (
    <InventoryContext.Provider value={value}>
      {children}
    </InventoryContext.Provider>
  )
}

// oxlint-disable-next-line react/only-export-components
export function useInventory() {
  const context = useContext(InventoryContext)
  if (!context) {
    throw new Error('useInventory debe usarse dentro de <InventoryProvider>.')
  }
  return context
}
