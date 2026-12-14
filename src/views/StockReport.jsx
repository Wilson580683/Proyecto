import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import ReportLayout, { ReportTable } from '../components/ReportLayout.jsx'
import { CATEGORIES, categoryLabel, categoryRank } from '../data/categories.js'
import { useInventory } from '../context/InventoryContext.jsx'
import { normalizeCode } from '../lib/codes.js'
import { exportReportXlsx } from '../lib/exportExcel.js'
import { inputClass, labelClass } from '../components/ui.jsx'

export default function StockReport() {
  const { rows, notify } = useInventory()
  const [category, setCategory] = useState('ALL')
  const [query, setQuery] = useState('')
  const [hideZero, setHideZero] = useState(false)

  const filtered = useMemo(() => {
    const compact = normalizeCode(query)
    const text = query.trim().toUpperCase()

    return rows
      .filter((row) => {
        if (category !== 'ALL' && row.category !== category) return false
        if (hideZero && row.stock <= 0) return false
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
  }, [rows, category, query, hideZero])

  const totalUnits = filtered.reduce((sum, row) => sum + row.stock, 0)

  const criteria = [
    `Área / categoría: ${
      category === 'ALL' ? 'Todas' : categoryLabel(category)
    }`,
    `Estado: ${hideZero ? 'Solo artículos con stock' : 'Todos los artículos'}`,
    `Búsqueda: ${query.trim() ? `“${query.trim()}”` : 'Ninguna'}`,
  ].join(' · ')

  async function handleExport() {
    try {
      await exportReportXlsx({
        filename: 'reporte-stock',
        sheetName: 'Stock de materiales',
        title: 'REPORTE DE STOCK DE MATERIALES',
        meta: [criteria],
        columns: ['CÓDIGO', 'DESCRIPCIÓN', 'ÁREA / CATEGORÍA', 'STOCK'],
        rows: filtered.map((row) => [
          row.code,
          row.description,
          categoryLabel(row.category),
          row.stock,
        ]),
        totals: ['', '', 'TOTAL GENERAL', totalUnits],
      })
      notify('success', 'Reporte de stock exportado a Excel.')
    } catch (error) {
      notify('error', `No se pudo exportar: ${error.message}`)
    }
  }

  return (
    <div>
      <div className="mx-auto max-w-5xl px-4 pt-6 sm:px-6 print:hidden">
        <div className="rounded-xl border border-line bg-white p-4 shadow-sm">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
            <div>
              <label className={labelClass} htmlFor="stock-report-query">
                Buscar
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="stock-report-query"
                  type="text"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Código o descripción"
                  className={`${inputClass} pl-9`}
                />
              </div>
            </div>
            <div>
              <label className={labelClass} htmlFor="stock-report-category">
                Área / categoría
              </label>
              <select
                id="stock-report-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className={inputClass}
              >
                <option value="ALL">Todas las áreas</option>
                {CATEGORIES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex items-center gap-2 pb-2 text-sm font-medium text-slate-600">
              <input
                type="checkbox"
                checked={hideZero}
                onChange={(event) => setHideZero(event.target.checked)}
                className="h-4 w-4 rounded border-slate-300 accent-terracotta"
              />
              Ocultar artículos con stock 0
            </label>
            <p className="pb-2 text-right text-xs font-medium text-slate-500">
              {filtered.length} artículos · {totalUnits} unidades
            </p>
          </div>
        </div>
      </div>

      <ReportLayout
        title="Reporte de Stock de Materiales"
        subtitle="Departamento de Almacén"
        criteria={criteria}
        onExport={handleExport}
        exportDisabled={filtered.length === 0}
      >
        <ReportTable
          columns={[
            { key: 'code', label: 'Código' },
            { key: 'description', label: 'Descripción' },
            { key: 'category', label: 'Área' },
            { key: 'stock', label: 'Stock', align: 'right' },
          ]}
          rows={filtered.map((row) => ({
            key: row.code,
            code: <span className="font-mono text-[11px] font-semibold">{row.code}</span>,
            description: row.description,
            category: categoryLabel(row.category),
            stock: row.stock,
          }))}
          footer={[
            { content: 'TOTAL GENERAL', colSpan: 3 },
            { content: totalUnits, align: 'right' },
          ]}
        />
      </ReportLayout>
    </div>
  )
}
