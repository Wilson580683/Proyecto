import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import ReportLayout, { ReportTable } from '../components/ReportLayout.jsx'
import { DEPARTMENTS } from '../data/departments.js'
import { useInventory } from '../context/InventoryContext.jsx'
import { formatDate, inDateRange } from '../lib/dates.js'
import { exportReportXlsx } from '../lib/exportExcel.js'
import { inputClass, labelClass } from '../components/ui.jsx'

export default function ExitReport() {
  const { exits, notify } = useInventory()
  const [department, setDepartment] = useState('ALL')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const text = query.trim().toUpperCase()
    return exits
      .filter((exit) => {
        if (department !== 'ALL' && exit.departmentCode !== department) return false
        if (!inDateRange(exit.date, from, to)) return false
        if (!text) return true
        return (
          exit.materialCode.includes(text) ||
          exit.description.includes(text) ||
          exit.requestNumber.toUpperCase().includes(text) ||
          exit.withdrawnBy.toUpperCase().includes(text)
        )
      })
      .sort((a, b) =>
        a.date === b.date
          ? a.requestNumber.localeCompare(b.requestNumber)
          : a.date.localeCompare(b.date),
      )
  }, [exits, department, from, to, query])

  const totalQuantity = filtered.reduce(
    (sum, exit) => sum + (Number(exit.quantity) || 0),
    0,
  )

  const departmentLabel =
    department === 'ALL'
      ? 'Todos'
      : DEPARTMENTS.find((item) => item.code === department)?.name ?? department

  const criteria = [
    `Departamento: ${departmentLabel}`,
    `Desde: ${from ? formatDate(from) : 'Sin límite'}`,
    `Hasta: ${to ? formatDate(to) : 'Sin límite'}`,
    `Material / solicitud / retira: ${query.trim() ? `“${query.trim()}”` : 'Todos'}`,
  ].join(' · ')

  async function handleExport() {
    try {
      await exportReportXlsx({
        filename: 'reporte-salida',
        sheetName: 'Salidas',
        title: 'REPORTE DE SALIDA DE MATERIALES',
        meta: [criteria],
        columns: [
          'SOLICITUD Nº',
          'CÓDIGO',
          'DESCRIPCIÓN',
          'FECHA',
          'CANTIDAD',
          'DEPARTAMENTO',
          'RETIRA',
        ],
        rows: filtered.map((exit) => [
          exit.requestNumber,
          exit.materialCode,
          exit.description,
          formatDate(exit.date),
          exit.quantity,
          exit.departmentName,
          exit.withdrawnBy,
        ]),
        totals: ['', '', 'TOTAL GENERAL', '', totalQuantity, '', ''],
      })
      notify('success', 'Reporte de salida exportado a Excel.')
    } catch (error) {
      notify('error', `No se pudo exportar: ${error.message}`)
    }
  }

  return (
    <div>
      <div className="mx-auto max-w-5xl px-4 pt-6 sm:px-6 print:hidden">
        <div className="rounded-xl border border-line bg-white p-4 shadow-sm">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
            <div className="lg:col-span-2">
              <label className={labelClass} htmlFor="exit-report-department">
                Departamento solicitante
              </label>
              <select
                id="exit-report-department"
                value={department}
                onChange={(event) => setDepartment(event.target.value)}
                className={inputClass}
              >
                <option value="ALL">Todos los departamentos</option>
                {DEPARTMENTS.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.code} — {item.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass} htmlFor="exit-report-from">
                Desde
              </label>
              <input
                id="exit-report-from"
                type="date"
                value={from}
                onChange={(event) => setFrom(event.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="exit-report-to">
                Hasta
              </label>
              <input
                id="exit-report-to"
                type="date"
                value={to}
                onChange={(event) => setTo(event.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="exit-report-query">
                Material / solicitud / retira
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="exit-report-query"
                  type="text"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Ej. HO002"
                  className={`${inputClass} pl-9`}
                />
              </div>
            </div>
          </div>
          <p className="mt-2 text-right text-xs font-medium text-slate-500">
            {filtered.length} registros · {totalQuantity} unidades
          </p>
        </div>
      </div>

      <ReportLayout
        title="Reporte de Salida de Materiales"
        subtitle="Departamento de Almacén"
        criteria={criteria}
        onExport={handleExport}
        exportDisabled={filtered.length === 0}
      >
        <ReportTable
          columns={[
            { key: 'request', label: 'Solicitud Nº' },
            { key: 'code', label: 'Código' },
            { key: 'description', label: 'Descripción' },
            { key: 'date', label: 'Fecha' },
            { key: 'quantity', label: 'Cantidad', align: 'right' },
            { key: 'department', label: 'Departamento' },
            { key: 'person', label: 'Retira' },
          ]}
          rows={filtered.map((exit) => ({
            key: exit.id,
            request: exit.requestNumber,
            code: <span className="font-mono text-[11px] font-semibold">{exit.materialCode}</span>,
            description: exit.description,
            date: formatDate(exit.date),
            quantity: exit.quantity,
            department: exit.departmentName,
            person: exit.withdrawnBy,
          }))}
          footer={[
            { content: 'TOTAL GENERAL', colSpan: 4 },
            { content: totalQuantity, align: 'right' },
            { content: '', colSpan: 2 },
          ]}
        />
      </ReportLayout>
    </div>
  )
}
