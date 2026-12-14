import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import ReportLayout, { ReportTable } from '../components/ReportLayout.jsx'
import { CATEGORIES, categoryLabel } from '../data/categories.js'
import { useInventory } from '../context/InventoryContext.jsx'
import { formatDate, inDateRange } from '../lib/dates.js'
import { exportReportXlsx } from '../lib/exportExcel.js'
import { inputClass, labelClass } from '../components/ui.jsx'

export default function EntryReport() {
  const { entries, materials, notify } = useInventory()
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('ALL')

  const categoryByCode = useMemo(
    () => new Map(materials.map((material) => [material.code, material.category])),
    [materials],
  )

  const filtered = useMemo(() => {
    const text = query.trim().toUpperCase()
    return entries
      .filter((entry) => {
        if (category !== 'ALL' && categoryByCode.get(entry.materialCode) !== category) {
          return false
        }
        if (!inDateRange(entry.date, from, to)) return false
        if (!text) return true
        return (
          entry.materialCode.includes(text) ||
          entry.description.includes(text) ||
          entry.invoiceNumber.toUpperCase().includes(text)
        )
      })
      .sort((a, b) =>
        a.date === b.date
          ? a.invoiceNumber.localeCompare(b.invoiceNumber)
          : a.date.localeCompare(b.date),
      )
  }, [entries, category, categoryByCode, from, to, query])

  const totalQuantity = filtered.reduce(
    (sum, entry) => sum + (Number(entry.quantity) || 0),
    0,
  )

  const criteria = [
    `Área / categoría: ${
      category === 'ALL' ? 'Todas' : categoryLabel(category)
    }`,
    `Desde: ${from ? formatDate(from) : 'Sin límite'}`,
    `Hasta: ${to ? formatDate(to) : 'Sin límite'}`,
    `Material / factura: ${query.trim() ? `“${query.trim()}”` : 'Todos'}`,
  ].join(' · ')

  async function handleExport() {
    try {
      await exportReportXlsx({
        filename: 'reporte-entrada',
        sheetName: 'Entradas',
        title: 'REPORTE DE ENTRADA DE MATERIALES',
        meta: [criteria],
        columns: ['FACTURA Nº', 'CÓDIGO', 'DESCRIPCIÓN', 'FECHA', 'CANTIDAD'],
        rows: filtered.map((entry) => [
          entry.invoiceNumber,
          entry.materialCode,
          entry.description,
          formatDate(entry.date),
          entry.quantity,
        ]),
        totals: ['', '', 'TOTAL GENERAL', '', totalQuantity],
      })
      notify('success', 'Reporte de entrada exportado a Excel.')
    } catch (error) {
      notify('error', `No se pudo exportar: ${error.message}`)
    }
  }

  return (
    <div>
      <div className="mx-auto max-w-5xl px-4 pt-6 sm:px-6 print:hidden">
        <div className="rounded-xl border border-line bg-white p-4 shadow-sm">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
            <div>
              <label className={labelClass} htmlFor="entry-report-from">
                Desde
              </label>
              <input
                id="entry-report-from"
                type="date"
                value={from}
                onChange={(event) => setFrom(event.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="entry-report-to">
                Hasta
              </label>
              <input
                id="entry-report-to"
                type="date"
                value={to}
                onChange={(event) => setTo(event.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="entry-report-category">
                Área / categoría
              </label>
              <select
                id="entry-report-category"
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
            <div>
              <label className={labelClass} htmlFor="entry-report-query">
                Código / descripción / factura
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="entry-report-query"
                  type="text"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Ej. HO002 o FAC-1000"
                  className={`${inputClass} pl-9`}
                />
              </div>
            </div>
            <p className="pb-2 text-right text-xs font-medium text-slate-500">
              {filtered.length} registros · {totalQuantity} unidades
            </p>
          </div>
        </div>
      </div>

      <ReportLayout
        title="Reporte de Entrada de Materiales"
        subtitle="Departamento de Almacén"
        criteria={criteria}
        onExport={handleExport}
        exportDisabled={filtered.length === 0}
      >
        <ReportTable
          columns={[
            { key: 'invoice', label: 'Factura Nº' },
            { key: 'code', label: 'Código' },
            { key: 'description', label: 'Descripción' },
            { key: 'date', label: 'Fecha' },
            { key: 'quantity', label: 'Cantidad', align: 'right' },
          ]}
          rows={filtered.map((entry) => ({
            key: entry.id,
            invoice: entry.invoiceNumber,
            code: <span className="font-mono text-[11px] font-semibold">{entry.materialCode}</span>,
            description: entry.description,
            date: formatDate(entry.date),
            quantity: entry.quantity,
          }))}
          footer={[
            { content: 'TOTAL GENERAL', colSpan: 4 },
            { content: totalQuantity, align: 'right' },
          ]}
        />
      </ReportLayout>
    </div>
  )
}
