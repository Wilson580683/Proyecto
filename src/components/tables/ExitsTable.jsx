import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { useInventory } from '../../context/InventoryContext.jsx'
import { formatDate } from '../../lib/dates.js'
import { EmptyState, inputClass } from '../ui.jsx'

const PAGE_SIZE = 100

export default function ExitsTable() {
  const { exits } = useInventory()
  const [query, setQuery] = useState('')
  const [showAll, setShowAll] = useState(false)

  const filtered = useMemo(() => {
    const text = query.trim().toUpperCase()
    return exits
      .filter(
        (exit) =>
          !text ||
          exit.requestNumber.toUpperCase().includes(text) ||
          exit.materialCode.includes(text) ||
          exit.description.includes(text) ||
          exit.departmentName.includes(text) ||
          exit.withdrawnBy.toUpperCase().includes(text),
      )
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
  }, [exits, query])

  const visible = showAll ? filtered : filtered.slice(0, PAGE_SIZE)
  const totalQuantity = filtered.reduce(
    (sum, exit) => sum + (Number(exit.quantity) || 0),
    0,
  )

  return (
    <div>
      <div className="flex flex-col gap-2 border-b border-slate-100 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por solicitud, código, departamento o persona…"
            className={`${inputClass} pl-9`}
          />
        </div>
        <p className="shrink-0 text-xs font-medium text-slate-500">
          {filtered.length} registros · {totalQuantity} unidades
        </p>
      </div>

      {filtered.length === 0 ? (
        <EmptyState>
          <p className="font-medium text-slate-600">Sin salidas registradas</p>
          <p>Registre la primera salida desde el formulario superior.</p>
        </EmptyState>
      ) : (
        <div className="max-h-[30rem] overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="sticky top-0 z-10 bg-slate-100 text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-3 py-2.5 font-semibold">Solicitud Nº</th>
                <th className="px-3 py-2.5 font-semibold">Código</th>
                <th className="px-3 py-2.5 font-semibold">Descripción</th>
                <th className="px-3 py-2.5 font-semibold">Fecha</th>
                <th className="px-3 py-2.5 text-right font-semibold">Cantidad</th>
                <th className="px-3 py-2.5 font-semibold">Departamento</th>
                <th className="px-3 py-2.5 font-semibold">Retira</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((exit) => (
                <tr key={exit.id} className="transition hover:bg-sand/60">
                  <td className="whitespace-nowrap px-3 py-2 font-mono text-[12px] text-slate-700">
                    {exit.requestNumber}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 font-mono text-[12px] font-semibold text-ink">
                    {exit.materialCode}
                  </td>
                  <td className="max-w-[18rem] px-3 py-2 text-slate-700">
                    <span className="line-clamp-2">{exit.description}</span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 tabular-nums text-slate-600">
                    {formatDate(exit.date)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-right font-semibold tabular-nums text-slate-800">
                    -{exit.quantity}
                  </td>
                  <td className="max-w-[14rem] px-3 py-2">
                    <span className="line-clamp-2 text-xs text-slate-600">
                      {exit.departmentName}
                    </span>
                  </td>
                  <td className="max-w-[12rem] px-3 py-2">
                    <span className="line-clamp-2 text-xs text-slate-600">
                      {exit.withdrawnBy}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center justify-between border-t border-slate-100 px-4 py-2 text-[11px] text-slate-500">
        <span>
          Mostrando {visible.length} de {filtered.length} salidas.
        </span>
        {filtered.length > PAGE_SIZE && !showAll ? (
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="font-semibold text-azul-dark hover:underline"
          >
            Ver todas
          </button>
        ) : null}
      </div>
    </div>
  )
}
