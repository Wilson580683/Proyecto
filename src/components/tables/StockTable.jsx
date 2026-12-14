import { useMemo, useState } from 'react'
import { Check, Search, X } from 'lucide-react'
import { CATEGORIES, categoryLabel, categoryRank } from '../../data/categories.js'
import { useInventory } from '../../context/InventoryContext.jsx'
import { normalizeCode } from '../../lib/codes.js'
import { Badge, EmptyState, inputClass } from '../ui.jsx'

export default function StockTable() {
  const { rows } = useInventory()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('ALL')
  const [status, setStatus] = useState('ALL')
  const [grouped, setGrouped] = useState(true)

  const filtered = useMemo(() => {
    const compact = normalizeCode(query)
    const text = query.trim().toUpperCase()

    return rows
      .filter((row) => {
        if (category !== 'ALL' && row.category !== category) return false
        if (status === 'IN' && row.stock <= 0) return false
        if (status === 'OUT' && row.stock !== 0) return false
        if (!text) return true
        return (
          row.code.includes(compact) ||
          (row.legacyCode ?? '').toUpperCase().includes(text) ||
          row.description.includes(text)
        )
      })
      .sort(
        (a, b) =>
          categoryRank(a.category) - categoryRank(b.category) ||
          a.code.localeCompare(b.code),
      )
  }, [rows, query, category, status])

  const totals = useMemo(
    () =>
      filtered.reduce(
        (accumulator, row) => ({
          totalIn: accumulator.totalIn + row.totalIn,
          totalOut: accumulator.totalOut + row.totalOut,
          stock: accumulator.stock + row.stock,
        }),
        { totalIn: 0, totalOut: 0, stock: 0 },
      ),
    [filtered],
  )

  const displayRows = useMemo(() => {
    if (!grouped || category !== 'ALL') {
      return filtered.map((row) => ({ type: 'row', key: row.code, row }))
    }

    const items = []
    let currentCategory = null
    for (const row of filtered) {
      if (row.category !== currentCategory) {
        currentCategory = row.category
        items.push({
          type: 'group',
          key: `group-${row.category}`,
          category: row.category,
        })
      }
      items.push({ type: 'row', key: row.code, row })
    }
    return items
  }, [filtered, grouped, category])

  return (
    <div>
      <div className="flex flex-col gap-2 border-b border-slate-100 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por código o descripción…"
            className={`${inputClass} pl-9`}
          />
        </div>
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className={`${inputClass} sm:w-56`}
          aria-label="Filtrar por área"
        >
          <option value="ALL">Todas las áreas</option>
          {CATEGORIES.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className={`${inputClass} sm:w-44`}
          aria-label="Filtrar por estado"
        >
          <option value="ALL">Todos los estados</option>
          <option value="IN">Con stock</option>
          <option value="OUT">Agotados</option>
        </select>
        <label className="flex shrink-0 items-center gap-2 text-xs font-medium text-slate-600">
          <input
            type="checkbox"
            checked={grouped}
            onChange={(event) => setGrouped(event.target.checked)}
            className="h-4 w-4 rounded border-slate-300 accent-terracotta"
          />
          Agrupar por área
        </label>
      </div>

      {filtered.length === 0 ? (
        <EmptyState>
          <p className="font-medium text-slate-600">Sin artículos que mostrar</p>
          <p>Ajuste la búsqueda o los filtros.</p>
        </EmptyState>
      ) : (
        <div className="max-h-[30rem] overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="sticky top-0 z-10 bg-slate-100 text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-3 py-2.5 font-semibold">Código</th>
                <th className="px-3 py-2.5 font-semibold">Descripción</th>
                <th className="px-3 py-2.5 font-semibold">Área / Categoría</th>
                <th className="px-3 py-2.5 text-right font-semibold">Entrada</th>
                <th className="px-3 py-2.5 text-right font-semibold">Salida</th>
                <th className="px-3 py-2.5 text-right font-semibold">Stock</th>
                <th className="px-3 py-2.5 text-center font-semibold">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayRows.map((entry) =>
                entry.type === 'group' ? (
                  <tr key={entry.key}>
                    <td
                      colSpan={7}
                      className="bg-amber-100 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-900"
                    >
                      {categoryLabel(entry.category)}
                    </td>
                  </tr>
                ) : (
                  <StockRow key={entry.key} row={entry.row} />
                ),
              )}
            </tbody>
            <tfoot className="sticky bottom-0 bg-slate-50 font-semibold text-slate-700">
              <tr>
                <td className="px-3 py-2.5" colSpan={3}>
                  Totales ({filtered.length} artículos)
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums">
                  {totals.totalIn}
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums">
                  {totals.totalOut}
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums">
                  {totals.stock}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      <p className="border-t border-slate-100 px-4 py-2 text-[11px] text-slate-500">
        Mostrando {filtered.length} de {rows.length} artículos del catálogo.
      </p>
    </div>
  )
}

function StockRow({ row }) {
  return (
    <tr className="transition hover:bg-sand/60">
      <td className="whitespace-nowrap px-3 py-2 font-mono text-[12px] font-semibold text-ink">
        {row.code}
      </td>
      <td className="max-w-[22rem] px-3 py-2 text-slate-700">
        <span className="line-clamp-2">{row.description}</span>
      </td>
      <td className="px-3 py-2">
        <Badge tone="slate">{categoryLabel(row.category)}</Badge>
      </td>
      <td className="px-3 py-2 text-right tabular-nums text-slate-600">
        {row.totalIn}
      </td>
      <td className="px-3 py-2 text-right tabular-nums text-slate-600">
        {row.totalOut}
      </td>
      <td
        className={`px-3 py-2 text-right font-bold tabular-nums ${
          row.stock > 0 ? 'text-slate-900' : 'text-red-600'
        }`}
      >
        {row.stock}
      </td>
      <td className="px-3 py-2 text-center">
        {row.stock > 0 ? (
          <span
            className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700"
            title="Stock disponible"
          >
            <Check className="h-3.5 w-3.5" /> Disponible
          </span>
        ) : (
          <span
            className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700"
            title="Stock agotado"
          >
            <X className="h-3.5 w-3.5" /> Agotado
          </span>
        )}
      </td>
    </tr>
  )
}
